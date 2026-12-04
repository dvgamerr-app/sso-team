<script setup>
import axios from 'axios'
import { computed, reactive, ref } from 'vue'

useHead({ title: 'Sign In · ' })
const route = useRoute()
const { baseUrl } = useRuntimeConfig().public
const cookies = useSsoCookies()
const loading = useLoadingIndicator()
const sign = reactive({ username: '', password: '' })
const signMessage = ref('')
const submitted = ref(false)

const { data: context } = await useAsyncData(
  () =>
    JSON.stringify([
      'sso-app',
      route.query.redirectUrl,
      route.query.applicationId,
      route.query.once,
      route.query.errorStatus,
    ]),
  async () => {
    const { redirectUrl, applicationId, once, errorStatus, errorMessage } =
      route.query
    if (errorStatus)
      return {
        error:
          typeof errorMessage === 'string' ? errorMessage : 'Page not found',
      }
    if (
      ![redirectUrl, applicationId, once].every(
        (value) => typeof value === 'string' && value,
      )
    ) {
      return { error: 'Page not found' }
    }
    let destination
    try {
      destination = new URL(redirectUrl)
    } catch {
      return { error: 'Page not found' }
    }
    if (
      !['http:', 'https:'].includes(destination.protocol) ||
      destination.username ||
      destination.password
    ) {
      return { error: 'Page not found' }
    }

    try {
      const { data } = await axios.get('/sso/', {
        baseURL: baseUrl,
        params: { redirectUrl },
        headers: { 'Application-ID': applicationId, 'Once-Key': once },
        timeout: 6400,
      })
      if (typeof data?.applicationName !== 'string' || !data.applicationName)
        return { error: 'Page not found' }
      return {
        redirectUrl: destination.href,
        applicationId,
        once,
        applicationName: data.applicationName,
      }
    } catch (error) {
      const message = error.response?.data?.error
      return {
        error:
          typeof message === 'string'
            ? message
            : 'Server is busy or something is wrong.',
      }
    }
  },
)

const IsError = computed(() => Boolean(context.value?.error))

function redirectToApp(client, token) {
  const url = new URL(client.redirectUrl)
  url.hash = new URLSearchParams({ token, once: client.once }).toString()
  return navigateTo(url.href, { external: true })
}

if (cookies.token.value && context.value && !context.value.error) {
  await redirectToApp(context.value, cookies.token.value)
}

async function onLogin() {
  const client = context.value
  if (!client || client.error || submitted.value) return
  if (!sign.username || !sign.password) {
    signMessage.value = sign.username
      ? 'Password is empty.'
      : 'Username is empty.'
    return
  }

  loading.start()
  submitted.value = true
  signMessage.value = ''
  try {
    const bytes = new TextEncoder().encode(sign.username + ':' + sign.password)
    const basic = btoa(String.fromCharCode(...bytes))
    const { data } = await axios.post('/v1/auth/sign-in', null, {
      baseURL: baseUrl,
      headers: { Authorization: 'Basic ' + basic },
      timeout: 6400,
    })
    if (typeof data?.token !== 'string' || !data.token)
      throw new Error('Server did not return a token.')
    cookies.name.value = client.applicationName
    cookies.id.value = client.applicationId
    cookies.token.value = data.token
    await redirectToApp(client, data.token)
  } catch (error) {
    const message = error.response?.data?.error
    signMessage.value = message
      ? message + ' (' + error.response.status + ')'
      : error.message
  } finally {
    submitted.value = false
    loading.finish()
  }
}
</script>

<template>
  <div class="signin h-100">
    <div v-if="IsError" class="h-100 w-100">
      <Ghost :title="context?.error" />
    </div>
    <div v-else class="d-flex">
      <div class="d-none d-lg-flex col-lg-12 col-xl-16 justify-content-end">
        <img class="ml-auto todos" src="../assets/todos_empty.svg" />
      </div>
      <div class="col-36 col-lg-24 col-xl-20">
        <div class="d-flex justify-content-center">
          <div class="col-32 col-sm-26 col-md-24">
            <div class="login-form pt-3">
              <h2>Sign-In</h2>
              <small
                >Please sign-in with
                <strong>{{ context?.applicationName }}</strong> to proceed.
              </small>
              <form v-tabindex class="mt-2" @submit.prevent="onLogin">
                <div class="form-group">
                  <input
                    v-model.trim="sign.username"
                    v-focus
                    :disabled="submitted"
                    tabindex="1"
                    type="text"
                    class="form-control username"
                    placeholder="TEAM Account ID (@touno.io)"
                  />
                  <input
                    v-model.trim="sign.password"
                    :disabled="submitted"
                    tabindex="2"
                    type="password"
                    class="form-control password"
                    placeholder="Password"
                  />
                  <small class="help-block text-danger text-bold">
                    <span v-if="signMessage">
                      <fa icon="fa-solid fa-triangle-exclamation" />
                      {{ signMessage }}
                    </span>
                  </small>
                </div>
                <button
                  :disabled="submitted"
                  tabindex="3"
                  type="submit"
                  class="btn btn-block btn-success"
                >
                  <fa
                    :icon="`fa-solid ${
                      submitted ? 'fa-arrows-rotate' : 'fa-right-to-bracket'
                    }`"
                    class="mr-2"
                    :class="{ 'fa-spin': submitted }"
                  />
                  <span
                    v-text="
                      submitted
                        ? 'Please wait...'
                        : retry > 0
                          ? 'Retry again, Sign In'
                          : 'Sign In'
                    "
                  ></span>
                </button>
              </form>
              <div class="row forgot-menu">
                <div class="col-36 pt-3">
                  <a href="/forgot-password">
                    <fa
                      icon="fa-solid fa-up-right-from-square"
                      style="font-size: 0.65rem"
                    />
                    Forgot your password ?
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
img.todos {
  max-width: 450px;
  width: 264px;
}
.login-form {
  > form {
    display: flex;
    flex-direction: column;
    row-gap: 0.6em;
  }

  .btn {
    color: var(--bs-white);
  }

  .custom-control-label {
    font-size: 0.9rem;
  }

  .form-control {
    &.username {
      border-radius: 2px 2px 0 0;
    }
    &.password {
      margin-top: -2px;
      border-radius: 0 0 2px 2px;
    }
    &:hover,
    &:focus,
    &:active {
      box-shadow: none;
    }
  }

  .forgot-menu {
    font-size: 0.8rem;
  }
}
</style>
