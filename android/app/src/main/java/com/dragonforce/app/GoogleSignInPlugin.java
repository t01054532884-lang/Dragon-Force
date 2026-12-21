package com.dragonforce.app;

import android.os.CancellationSignal;
import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.NoCredentialException;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import java.util.concurrent.Executor;

/**
 * 안드로이드 구글 로그인(2026-12-22, 개발 2팀). 구글 공식 Credential Manager로 계정 고르기 창을 띄워 ID 토큰만 받는다.
 * 토큰을 Firebase 계정에 붙이는 일은 웹 코드(src/systems/googleAuth.ts → Cloud.ts)가 한다.
 * 외부 플러그인 대신 직접 쓴 이유: iOS 빌드에 아무것도 더하지 않고, google-services.json(네이티브 Firebase)이 필요 없어서.
 * 거절 코드: cancelled(사용자가 닫음) · no-account(기기에 구글 계정 없음) · unavailable(클라이언트 ID 없음) · failed
 */
@CapacitorPlugin(name = "GoogleSignIn")
public class GoogleSignInPlugin extends Plugin {

    @PluginMethod
    public void signIn(PluginCall call) {
        String clientId = call.getString("serverClientId");
        if (clientId == null || clientId.isEmpty()) {
            call.reject("serverClientId 없음", "unavailable");
            return;
        }
        // 버튼을 눌렀을 때 쓰는 "Google로 로그인" 창(이미 로그인한 계정만 고르는 자동 창이 아니라 계정 추가까지 되는 창)
        GetSignInWithGoogleOption option = new GetSignInWithGoogleOption.Builder(clientId).build();
        GetCredentialRequest request = new GetCredentialRequest.Builder().addCredentialOption(option).build();
        CredentialManager manager = CredentialManager.create(getContext());
        Executor main = ContextCompat.getMainExecutor(getContext());
        manager.getCredentialAsync(getActivity(), request, new CancellationSignal(), main,
            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                @Override
                public void onResult(GetCredentialResponse response) {
                    Credential c = response.getCredential();
                    if (!(c instanceof CustomCredential) || !GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) {
                        call.reject("구글 ID 토큰이 아님", "failed");
                        return;
                    }
                    try {
                        GoogleIdTokenCredential g = GoogleIdTokenCredential.createFrom(c.getData());
                        JSObject r = new JSObject();
                        r.put("idToken", g.getIdToken());
                        call.resolve(r);
                    } catch (Exception e) {
                        call.reject("구글 ID 토큰 읽기 실패", "failed", e);
                    }
                }

                @Override
                public void onError(@NonNull GetCredentialException e) {
                    if (e instanceof GetCredentialCancellationException) call.reject("취소", "cancelled");
                    else if (e instanceof NoCredentialException) call.reject("구글 계정 없음", "no-account");
                    else call.reject(String.valueOf(e.getMessage()), "failed", e);
                }
            });
    }

    /** 계정 삭제 때: 이 앱이 기억한 구글 로그인 상태를 지운다(다음 로그인 때 계정을 다시 고르게) */
    @PluginMethod
    public void signOut(PluginCall call) {
        CredentialManager manager = CredentialManager.create(getContext());
        manager.clearCredentialStateAsync(new ClearCredentialStateRequest(), new CancellationSignal(),
            ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<Void, ClearCredentialException>() {
                @Override
                public void onResult(Void unused) {
                    call.resolve();
                }

                @Override
                public void onError(@NonNull ClearCredentialException e) {
                    call.resolve(); // 지우기 실패는 계정 삭제를 막지 않는다
                }
            });
    }
}
