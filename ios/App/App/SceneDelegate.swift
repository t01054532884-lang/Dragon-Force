import UIKit
import Capacitor
import GameKit

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = AppBridgeViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

/// 앱 안 플러그인(1.1.0 게임센터)을 등록하려고 CAPBridgeViewController를 감싼 것 — 나머지는 그대로
class AppBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(GameCenterPlugin())
    }
}

/// iOS 게임센터 리더보드(1.1.0, 토스와 같은 점수식 src/data/leaderboard.ts).
/// - signIn: 조용히 로그인 시도. 로그인 화면이 필요하면 바로 띄우지 않고 보관했다가 랭킹 버튼을 누를 때 띄운다(튜토리얼·전투를 가리지 않게)
/// - submitScore: 로그인돼 있을 때만(리더보드는 ASC에서 '최고 점수' 유형)
/// - showLeaderboard: 로그인 안 됐으면 보관한 로그인 화면부터
@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin, GKGameCenterControllerDelegate {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "submitScore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showLeaderboard", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "reportAchievements", returnType: CAPPluginReturnPromise),
    ]

    private var loginVC: UIViewController?
    private var started = false

    private func startAuth(_ done: ((Bool) -> Void)? = nil) {
        if started {
            done?(GKLocalPlayer.local.isAuthenticated)
            return
        }
        started = true
        var answered = false
        GKLocalPlayer.local.authenticateHandler = { [weak self] vc, _ in
            self?.loginVC = vc
            if !answered {
                answered = true
                done?(GKLocalPlayer.local.isAuthenticated)
            }
        }
    }

    @objc func signIn(_ call: CAPPluginCall) {
        startAuth { ok in call.resolve(["authenticated": ok]) }
    }

    @objc func submitScore(_ call: CAPPluginCall) {
        guard let id = call.getString("leaderboardId"), let score = call.getInt("score") else {
            call.reject("args")
            return
        }
        guard GKLocalPlayer.local.isAuthenticated else {
            call.reject("notAuthenticated")
            return
        }
        GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [id]) { err in
            if let err = err { call.reject(err.localizedDescription) } else { call.resolve() }
        }
    }

    @objc func showLeaderboard(_ call: CAPPluginCall) {
        guard let id = call.getString("leaderboardId") else {
            call.reject("args")
            return
        }
        startAuth()
        DispatchQueue.main.async {
            guard let host = self.bridge?.viewController else {
                call.reject("noView")
                return
            }
            if !GKLocalPlayer.local.isAuthenticated {
                if let vc = self.loginVC {
                    host.present(vc, animated: true)
                    call.resolve(["shown": "login"])
                } else {
                    call.resolve(["shown": "none"]) // 게임센터를 꺼 둠 → 앱이 안내 문구
                }
                return
            }
            let vc = GKGameCenterViewController(leaderboardID: id, playerScope: .global, timeScope: .allTime)
            vc.gameCenterDelegate = self
            host.present(vc, animated: true)
            call.resolve(["shown": "leaderboard"])
        }
    }

    /// 업적 진행률(0~100) 여러 개를 한 번에. 100이면 달성 배너
    @objc func reportAchievements(_ call: CAPPluginCall) {
        guard let items = call.getArray("items") as? [[String: Any]] else {
            call.reject("args")
            return
        }
        guard GKLocalPlayer.local.isAuthenticated else {
            call.reject("notAuthenticated")
            return
        }
        let list: [GKAchievement] = items.compactMap { item in
            guard let id = item["id"] as? String else { return nil }
            let pct = (item["percent"] as? NSNumber)?.doubleValue ?? 0
            let a = GKAchievement(identifier: id)
            a.percentComplete = min(100, max(0, pct))
            a.showsCompletionBanner = true
            return a
        }
        GKAchievement.report(list) { err in
            if let err = err { call.reject(err.localizedDescription) } else { call.resolve() }
        }
    }

    public func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true)
    }
}
