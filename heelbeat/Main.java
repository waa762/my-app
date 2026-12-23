package cn.heelbeat.game;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.speech.tts.TextToSpeech;
import java.util.Locale;
public class Main extends Activity {
 WebView web;
 PermissionRequest pending;
 TextToSpeech voice;
 static final String CAMERA="android.permission.CAMERA", ORIGIN="https://appassets.androidplatform.net";
 public class Voice {
  @JavascriptInterface public void say(String text){if(voice!=null)voice.speak(text,0,null,"beat");}
  @JavascriptInterface public void stop(){if(voice!=null)voice.stop();}
 }
 public void onCreate(Bundle state){
  super.onCreate(state);
  voice=new TextToSpeech(this,new TextToSpeech.OnInitListener(){
   public void onInit(int code){if(code==0&&voice!=null){voice.setLanguage(Locale.SIMPLIFIED_CHINESE);voice.setSpeechRate(1.3f);}}
  });
  web=new WebView(this);setContentView(web);web.setKeepScreenOn(true);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  web.addJavascriptInterface(new Voice(),"Voice");
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
   public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
    if((ORIGIN+"/index.html").equals(r.getUrl().toString()))try{
     return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));
    }catch(Exception ignored){}
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   public void onPermissionRequest(PermissionRequest r){
    if(!"appassets.androidplatform.net".equals(r.getOrigin().getHost())||!java.util.Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)||pending!=null){r.deny();return;}
    pending=r;
    if(checkSelfPermission(CAMERA)==0)resolve();else requestPermissions(new String[]{CAMERA},1);
   }
   public void onPermissionRequestCanceled(PermissionRequest r){if(pending==r)pending=null;}
  });
  web.loadUrl(ORIGIN+"/index.html");
 }
 void resolve(){
  if(pending==null)return;
  if(checkSelfPermission(CAMERA)==0)pending.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});else pending.deny();
  pending=null;
 }
 public void onRequestPermissionsResult(int code,String[] p,int[] result){resolve();}
 protected void onStop(){super.onStop();web.evaluateJavascript("if(typeof home==='function' && (camera || stream))home();else if(typeof pause==='function')pause()",null);voice.stop();}
 protected void onDestroy(){web.destroy();voice.shutdown();super.onDestroy();}
}
