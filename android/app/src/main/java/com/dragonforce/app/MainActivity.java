package com.dragonforce.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GoogleSignInPlugin.class); // 앱 안 플러그인(구글 로그인)은 super.onCreate 전에 등록
        super.onCreate(savedInstanceState);
    }
}
