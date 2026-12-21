package com.dragonforce.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // 앱 안 플러그인(구글 로그인·Play 게임즈 랭킹)은 super.onCreate 전에 등록
        registerPlugin(GoogleSignInPlugin.class);
        registerPlugin(PlayGamesPlugin.class);
        PlayGamesPlugin.init(this); // 프로젝트 ID가 들어간 빌드만 Play 게임즈 초기화(자동 로그인)
        super.onCreate(savedInstanceState);
    }
}
