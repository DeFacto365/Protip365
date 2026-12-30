package com.defacto365.protipcloud

import android.content.IntentSender
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.AuthorizationResult
import com.google.android.gms.auth.api.identity.ClearTokenRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.CommonStatusCodes
import com.google.android.gms.common.api.Scope
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val AUTHORIZE_CODE = 4365

// Only the app's own hidden folder. The app can't see the person's other Drive files.
private const val APP_FOLDER = "https://www.googleapis.com/auth/drive.appdata"

class ProTipCloudModule : Module() {
  private var pending: Promise? = null

  override fun definition() = ModuleDefinition {
    Name("ProTipCloud")

    // Resolves a short-lived Google access token. Google shows its own screen the first time.
    AsyncFunction("authorize") { chooseAccount: Boolean, promise: Promise ->
      if (pending != null) {
        promise.reject("cloud_cancelled", "A Google request is already open", null)
        return@AsyncFunction
      }
      val activity = appContext.throwingActivity
      val request = AuthorizationRequest.builder().setRequestedScopes(listOf(Scope(APP_FOLDER)))
      if (chooseAccount) {
        request.setPrompt(AuthorizationRequest.Prompt.SELECT_ACCOUNT)
      }
      pending = promise
      Identity.getAuthorizationClient(activity)
        .authorize(request.build())
        .addOnSuccessListener { result ->
          val consent = result.pendingIntent
          if (result.hasResolution() && consent != null) {
            try {
              activity.startIntentSenderForResult(consent.intentSender, AUTHORIZE_CODE, null, 0, 0, 0)
            } catch (error: IntentSender.SendIntentException) {
              fail(error)
            }
          } else {
            finish(result)
          }
        }
        .addOnFailureListener { fail(it) }
    }

    AsyncFunction("forgetToken") { token: String, promise: Promise ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      Identity.getAuthorizationClient(context)
        .clearToken(ClearTokenRequest.builder().setToken(token).build())
        .addOnCompleteListener { promise.resolve(null) }
    }

    OnActivityResult { activity, payload ->
      if (payload.requestCode != AUTHORIZE_CODE || pending == null) {
        return@OnActivityResult
      }
      val data = payload.data
      if (data == null) {
        reject("cloud_cancelled", "Google Drive access was not granted", null)
        return@OnActivityResult
      }
      try {
        finish(Identity.getAuthorizationClient(activity).getAuthorizationResultFromIntent(data))
      } catch (error: ApiException) {
        fail(error)
      }
    }

    OnDestroy {
      reject("cloud_cancelled", "The app was closed", null)
    }
  }

  private fun finish(result: AuthorizationResult) {
    val token = result.accessToken
    if (token == null || !result.grantedScopes.contains(APP_FOLDER)) {
      reject("cloud_cancelled", "Google Drive access was not granted", null)
      return
    }
    val promise = pending
    pending = null
    promise?.resolve(token)
  }

  private fun fail(error: Exception) {
    val code = when ((error as? ApiException)?.statusCode) {
      CommonStatusCodes.CANCELED -> "cloud_cancelled"
      CommonStatusCodes.NETWORK_ERROR, CommonStatusCodes.TIMEOUT -> "cloud_offline"
      else -> "cloud_off"
    }
    reject(code, error.message, error)
  }

  private fun reject(code: String, message: String?, cause: Throwable?) {
    val promise = pending
    pending = null
    promise?.reject(code, message, cause)
  }
}
