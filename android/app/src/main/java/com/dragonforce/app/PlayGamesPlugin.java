package com.dragonforce.app;

import android.content.Context;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.PlayGamesSdk;

/**
 * 안드로이드 랭킹(Google Play 게임즈 서비스 v2, 2026-12-22 개발 2팀) — iOS GameCenterPlugin과 같은 역할.
 * 프로젝트 ID는 빌드 환경 변수 PGS_PROJECT_ID → 문자열 자원 game_services_project_id(build.gradle resValue).
 * 비어 있으면 아무것도 초기화하지 않고 enabled=false(웹 코드가 랭킹 버튼을 숨김).
 * 리더보드 ID는 웹 코드가 넘긴다(VITE_PGS_LB_*).
 */
@CapacitorPlugin(name = "PlayGames")
public class PlayGamesPlugin extends Plugin {

    /** 프로젝트 ID가 들어간 빌드인지 */
    static boolean configured(Context c) {
        int id = c.getResources().getIdentifier("game_services_project_id", "string", c.getPackageName());
        return id != 0 && !c.getString(id).trim().isEmpty();
    }

    /** MainActivity가 앱 시작 때 부른다(설정된 빌드만) */
    static void init(Context c) {
        if (configured(c)) PlayGamesSdk.initialize(c.getApplicationContext());
    }

    private boolean ready(PluginCall call) {
        if (configured(getContext())) return true;
        call.reject("Play 게임즈 서비스 설정 없음", "unavailable");
        return false;
    }

    @PluginMethod
    public void isEnabled(PluginCall call) {
        JSObject r = new JSObject();
        r.put("enabled", configured(getContext()));
        call.resolve(r);
    }

    /** 로그인 상태 확인. interactive=true면 로그인 안 됐을 때 Play 게임즈 로그인 창을 띄운다 */
    @PluginMethod
    public void signIn(PluginCall call) {
        if (!ready(call)) return;
        boolean interactive = Boolean.TRUE.equals(call.getBoolean("interactive", false));
        PlayGames.getGamesSignInClient(getActivity()).isAuthenticated().addOnCompleteListener(t -> {
            boolean ok = t.isSuccessful() && t.getResult() != null && t.getResult().isAuthenticated();
            if (ok || !interactive) {
                JSObject r = new JSObject();
                r.put("authenticated", ok);
                call.resolve(r);
                return;
            }
            PlayGames.getGamesSignInClient(getActivity()).signIn().addOnCompleteListener(t2 -> {
                JSObject r = new JSObject();
                r.put("authenticated", t2.isSuccessful() && t2.getResult() != null && t2.getResult().isAuthenticated());
                call.resolve(r);
            });
        });
    }

    @PluginMethod
    public void submitScore(PluginCall call) {
        if (!ready(call)) return;
        String id = call.getString("leaderboardId");
        Long score = call.getLong("score");
        if (id == null || id.isEmpty() || score == null) {
            call.reject("leaderboardId·score 없음", "failed");
            return;
        }
        PlayGames.getLeaderboardsClient(getActivity()).submitScoreImmediate(id, score).addOnCompleteListener(t -> {
            if (t.isSuccessful()) call.resolve();
            else call.reject("점수 제출 실패", "failed", t.getException());
        });
    }

    /** 모든 리더보드 목록 화면 */
    @PluginMethod
    public void showLeaderboards(PluginCall call) {
        if (!ready(call)) return;
        PlayGames.getLeaderboardsClient(getActivity()).getAllLeaderboardsIntent().addOnCompleteListener(t -> {
            if (!t.isSuccessful() || t.getResult() == null) {
                call.reject("랭킹 화면을 열지 못함", "failed", t.getException());
                return;
            }
            getActivity().startActivityForResult(t.getResult(), 9004); // 구글 안내: 결과는 없지만 ForResult로 연다
            call.resolve();
        });
    }
}
