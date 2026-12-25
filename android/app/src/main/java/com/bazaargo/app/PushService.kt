package com.bazaargo.app

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.os.Build
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

// App khula ho tab notification yahan se dikhta hai
class PushService : FirebaseMessagingService() {
    override fun onMessageReceived(m: RemoteMessage) {
        val n = m.notification ?: return
        val nm = getSystemService(NotificationManager::class.java)
        if (Build.VERSION.SDK_INT >= 26)
            nm.createNotificationChannel(NotificationChannel("orders", "Orders aur offers", NotificationManager.IMPORTANCE_HIGH))
        val open = Intent(this, MainActivity::class.java).putExtra("link", m.data["link"])
        val id = System.currentTimeMillis().toInt()
        val pi = PendingIntent.getActivity(this, id, open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val b = if (Build.VERSION.SDK_INT >= 26) android.app.Notification.Builder(this, "orders")
                else @Suppress("DEPRECATION") android.app.Notification.Builder(this)
        nm.notify(id, b.setSmallIcon(R.drawable.ic_notify).setContentTitle(n.title).setContentText(n.body)
            .setContentIntent(pi).setAutoCancel(true).build())
    }
}
