package com.bazaargo.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlertDialog
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.view.Gravity
import android.view.View
import android.webkit.*
import android.widget.*
import androidx.activity.ComponentActivity
import androidx.activity.addCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.lifecycle.lifecycleScope
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.firebase.messaging.FirebaseMessaging
import kotlinx.coroutines.launch
import org.json.JSONObject

private const val HOST = "wellcart.site"
private const val HOME = "https://$HOST/"

class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private lateinit var exitToast: View
    private var lastBack = 0L
    private var geo: Pair<String, GeolocationPermissions.Callback>? = null

    private val askNotify = registerForActivityResult(ActivityResultContracts.RequestPermission()) {}
    private val askLocation = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { r ->
        geo?.let { (origin, cb) -> cb.invoke(origin, r.values.any { it }, false) }
        geo = null
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        WebView.setWebContentsDebuggingEnabled(false)
        if (Build.VERSION.SDK_INT >= 26)
            getSystemService(NotificationManager::class.java).createNotificationChannel(
                NotificationChannel("orders", "Orders aur offers", NotificationManager.IMPORTANCE_HIGH))

        web = WebView(this)
        exitToast = makeExitToast()
        val root = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#0B63E5"))
            addView(web, FrameLayout.LayoutParams(-1, -1))
            addView(exitToast, FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL)
                .apply { bottomMargin = dp(96) })
        }
        setContentView(root)
        WindowCompat.getInsetsController(window, root).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
        }
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val i = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.ime())
            v.setPadding(i.left, i.top, i.right, i.bottom)
            WindowInsetsCompat.CONSUMED
        }

        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            setGeolocationEnabled(true)
            // Har mobile screen par sahi fit
            useWideViewPort = true
            loadWithOverviewMode = true
            textZoom = 100            // phone ka bada font layout na bigade
            setSupportZoom(false)
        }
        web.apply {
            overScrollMode = View.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
        }
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true) // payment page ke liye

        // Bridge sirf apni site ko milta hai, payment page ko nahi
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "AndroidApp", setOf("https://$HOST")) { _, msg, _, mainFrame, _ ->
                if (mainFrame) when (msg.data) {
                    "google" -> googleSignIn()
                    "push" -> setupPush()
                }
            }
        }

        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean {
                val url = r.url.toString()
                if (r.url.scheme == "https") return false // checkout app ke andar hi
                if (r.url.scheme != "http") openOutside(url) // upi:, intent:, tel:
                return true
            }
            override fun onReceivedError(v: WebView, r: WebResourceRequest, e: WebResourceError) {
                if (r.isForMainFrame && !isFinishing) AlertDialog.Builder(this@MainActivity)
                    .setTitle("Internet nahi mil raha")
                    .setMessage("Connection check karke dobara try karein.")
                    .setPositiveButton("Retry") { _, _ -> v.loadUrl(HOME) }
                    .setCancelable(false).show()
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onGeolocationPermissionsShowPrompt(origin: String, cb: GeolocationPermissions.Callback) {
                if (Uri.parse(origin).host != HOST) return cb.invoke(origin, false, false)
                geo = origin to cb
                askLocation.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION))
            }
        }

        onBackPressedDispatcher.addCallback(this) { handleBack() }
        web.loadUrl(linkFrom(intent) ?: HOME)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        linkFrom(intent)?.let { web.loadUrl(it) }
    }

    private fun linkFrom(i: Intent?) = i?.getStringExtra("link")?.takeIf {
        val u = Uri.parse(it); u.scheme == "https" && u.host == HOST
    }

    private fun handleBack() {
        if (Uri.parse(web.url ?: HOME).host != HOST) { // payment page par
            if (web.canGoBack()) web.goBack() else web.loadUrl(HOME)
            return
        }
        web.evaluateJavascript("!!(window.appBack && window.appBack())") { handled ->
            if (handled == "true") return@evaluateJavascript
            val now = SystemClock.elapsedRealtime()
            if (lastBack != 0L && now - lastBack < 2000) finish()
            else {
                lastBack = now
                exitToast.visibility = View.VISIBLE
                exitToast.removeCallbacks(hide)
                exitToast.postDelayed(hide, 2000)
            }
        }
    }
    private val hide = Runnable { exitToast.visibility = View.GONE }

    // Aapki screenshot jaisa: dark box, logo, text
    private fun makeExitToast() = LinearLayout(this).apply {
        gravity = Gravity.CENTER_VERTICAL
        setPadding(dp(16), dp(14), dp(18), dp(14))
        background = GradientDrawable().apply { setColor(Color.parseColor("#F0262626")); cornerRadius = dp(16).toFloat() }
        elevation = dp(8).toFloat()
        visibility = View.GONE
        addView(ImageView(context).apply { setImageResource(R.drawable.logo) }, LinearLayout.LayoutParams(dp(24), dp(24)))
        addView(TextView(context).apply {
            text = "Press again to exit"; setTextColor(Color.WHITE); textSize = 15f; setPadding(dp(10), 0, 0, 0)
        })
    }

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private fun openOutside(url: String) {
        try {
            val i = if (url.startsWith("intent:")) Intent.parseUri(url, Intent.URI_INTENT_SCHEME)
                    else Intent(Intent.ACTION_VIEW, Uri.parse(url))
            i.addCategory(Intent.CATEGORY_BROWSABLE)
            i.component = null
            i.selector = null
            startActivity(i)
        } catch (e: Exception) {
            Toast.makeText(this, "Ye app phone mein nahi mila", Toast.LENGTH_SHORT).show()
        }
    }

    private fun googleSignIn() {
        val option = GetSignInWithGoogleOption.Builder(getString(R.string.default_web_client_id)).build()
        val request = GetCredentialRequest.Builder().addCredentialOption(option).build()
        lifecycleScope.launch {
            try {
                val c = CredentialManager.create(this@MainActivity).getCredential(this@MainActivity, request).credential
                if (c is CustomCredential && c.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL)
                    call("onGoogleToken", GoogleIdTokenCredential.createFrom(c.data).idToken)
                else call("onGoogleError", "account nahi mila")
            } catch (e: Exception) {
                call("onGoogleError", e.message ?: "cancel")
            }
        }
    }

    private fun setupPush() {
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            askNotify.launch(Manifest.permission.POST_NOTIFICATIONS)
        FirebaseMessaging.getInstance().token.addOnSuccessListener { call("onAppToken", it) }
    }

    private fun call(fn: String, value: String) {
        if (Uri.parse(web.url ?: "").host == HOST)
            web.evaluateJavascript("window.$fn && window.$fn(${JSONObject.quote(value)})", null)
    }
}
