<script setup>
import axios from 'axios'
import { onMounted, reactive } from 'vue'

defineOptions({ name: 'ExamplePage' })
useHead({ title: 'SSO Example · ' })
const route = useRoute()
const router = useRouter()
const { baseUrl, ssoUrl, ssoAppID, ssoRedirectURL } = useRuntimeConfig().public
const cookies = useSsoCookies()
const sign = reactive({ redirected: false, approved: false, reload: false })
const { data: auth, refresh } = await useAsyncData(
  'sso-account',
  async () => {
    const token = cookies.token.value
    const signedOut = { loggedIn: false }
    if (!token) return signedOut

    try {
      const { data, headers } = await axios.get('/v1/auth/account', {
        baseURL: baseUrl,
        headers: { Authorization: 'Bearer ' + token },
        timeout: 6400,
      })
      const updatedToken = headers['sso-token'] || token
      if (updatedToken !== token) cookies.token.value = updatedToken
      return {
        loggedIn: true,
        user: data,
        token: updatedToken,
        appName: cookies.name.value,
      }
    } catch {
      return { ...signedOut, error: true }
    }
  },
  { default: () => ({ loggedIn: false }) },
)

onMounted(async () => {
  const token = new URLSearchParams(route.hash.slice(1)).get('token')
  if (token) {
    cookies.token.value = token
    await router.replace({ path: route.path, query: route.query, hash: '' })
    await refresh()
  } else if (auth.value.error) {
    cookies.token.value = null
  }
})

function onSignIn() {
  sign.redirected = true
  const query = new URLSearchParams({
    applicationId: ssoAppID,
    redirectUrl: ssoRedirectURL,
    once: btoa(new Date().toISOString()),
  })
  window.location.assign(ssoUrl.replace(/\/$/, '') + '/sign-in?' + query)
}

function onSignOutCancel() {
  sign.approved = false
}

async function onSignOutConfirm() {
  if (!sign.approved) {
    sign.approved = true
    return
  }
  sign.reload = true
  cookies.token.value = null
  cookies.id.value = null
  await refresh()
  sign.reload = false
  sign.approved = false
}
</script>

<template>
  <div class="row example">
    <div class="col-sm-22 col-36 mb-3 mb-sm-1 project">
      <div v-if="!auth.loggedIn" class="mt-4">
        <h5>Example Sign-On</h5>
        Single Sign-On (SSO) solutions provide users with an easier way to
        access all of their accounts. Implementing these solutions allows you to
        access all of your accounts, with just one set of credentials.
      </div>
      <h5 class="mt-3 mb-2">Sitemap</h5>
      <ul>
        <li>
          <strong>Projects</strong>
          <ul>
            <h6>Golive</h6>
            <li>
              <a href="https://notice.touno.io" target="_blank"
                >Notice Manager</a
              >
            </li>
            <li>
              <a
                href="https://github.com/touno-io/hentai-downloader"
                target="_blank"
                >Hentai Downloader (Windows App)</a
              >
            </li>
            <li>
              <a
                href="https://github.com/touno-io/psp-library-win"
                target="_blank"
                >PSP Library (Windows App)</a
              >
            </li>
            <li>
              <a href="https://github.com/touno-io/node-debuger" target="_blank"
                >Debugger (node_modules)</a
              >
            </li>
            <h6>Implement</h6>
            <li>
              <a href="https://github.com/touno-io/gokub-bot" target="_blank"
                >GoKub Bot</a
              >
            </li>
            <li>
              <a
                href="https://github.com/touno-io/team-tasklist"
                target="_blank"
                >TEAM Tasklist</a
              >
            </li>
          </ul>
        </li>
        <li>
          <a href="https://docs.touno.io/" target="_blank">Documentation</a>
        </li>
        <li>
          <strong>Terms & Conditions</strong>
          <ul>
            <li>
              <a href="https://legal.touno.io/terms-use"
                >Terms and Conditions</a
              >
            </li>
            <li><a href="https://legal.touno.io/privacy">Privacy Policy</a></li>
            <li><a href="https://legal.touno.io/cookies">Cookies Policy</a></li>
          </ul>
        </li>
        <li>
          <a href="https://mr.touno.io" target="_blank">About Us</a>
        </li>
        <li>
          <a href="https://health.touno.io/" target="_blank">Uptime Stats</a>
        </li>
      </ul>
      <div v-if="auth.loggedIn" class="mt-2">
        <strong
          >After you login
          <span class="badge bg-secondary" v-text="auth.appName" /> you will see
          these information:</strong
        >
        <div class="mt-4">
          <h5>
            JWT Encoded
            <fa
              icon="fa-solid fa-up-right-from-square"
              class="ml-3"
              style="font-size: 0.85rem"
            />
            <a href="https://jwt.io/" target="_blank" rel="noopener noreferrer"
              >jwt.io</a
            >
          </h5>
          <div class="jwt">
            <span
              v-for="(jwt, i) in auth.token.split('.')"
              :key="i"
              :class="`token_${i}`"
              v-text="`${jwt}${i < 2 ? '.' : ''}`"
            />
          </div>
        </div>
      </div>
    </div>
    <div v-if="!auth.loggedIn" class="col-sm-14 col-36 logined">
      <h5>Guest User</h5>
      <div>Please click Sign-In Button.</div>
      <button
        type="button"
        class="btn btn-primary mt-3"
        :disabled="sign.redirected"
        @click="onSignIn"
      >
        <fa
          :icon="`fa-solid ${
            sign.redirected ? 'fa-arrows-rotate' : 'fa-right-to-bracket'
          }`"
          class="mr-2"
          :class="{ 'fa-spin': sign.redirected }"
        />
        <span v-text="sign.redirected ? 'Redirect...' : 'Sign-In TOUNO.io'" />
      </button>
    </div>
    <div v-else class="col-sm-14 col-36 logined">
      <img
        :src="`${auth.user.gravatar}?s=220&d=404`"
        class="rounded-circle mb-3"
        width="120"
        height="120"
        :alt="auth.user.name"
      />
      <h5 v-text="`Welcome, ${auth.user.name}`" />
      <p class="text-muted">
        {{ auth.user.job }}
        <span class="badge bg-info text-white" v-text="auth.user.level" />
      </p>
      <button
        type="button"
        class="btn mt-3"
        :class="!sign.approved ? 'btn-warning' : 'btn-danger'"
        :disabled="sign.reload"
        @click="onSignOutConfirm"
      >
        <fa
          :icon="`fa-solid ${
            !sign.approved ? 'fa-right-from-bracket' : 'fa-circle-check'
          }`"
          class="mr-2"
        />
        <span
          v-text="
            sign.approved ? (sign.reload ? 'Good bye...' : 'Confirm') : 'Logout'
          "
        ></span>
      </button>
      <button
        v-show="sign.approved"
        type="button"
        class="btn btn-secondary ml-1 mt-3"
        @click="onSignOutCancel"
      >
        <span>Cancel</span>
      </button>
    </div>
  </div>
</template>

<style lang="scss">
@media screen and (max-width: 450px) {
  .example {
    display: flex;
    flex-direction: row;
    .logined {
      order: 1;
      text-align: center;
    }
    .project {
      order: 2;
    }
  }
}
.example {
  ul {
    padding-left: 1.5em;

    h6 {
      margin: 0.5em 0 0.2em 0;
    }
  }
}

.jwt {
  border: #363d5a solid 1px;
  display: block;
  padding: 1.25em;
  border-radius: 0.3em;
  word-wrap: break-word;
  word-break: break-all;

  > span {
    display: inline;

    // &:not(:last-child)::after {
    //   content: '.';
    //   color: var(--text-color);
    //   margin: 0 .25em;
    // }

    &.token_0 {
      color: #41b883;
    }
    &.token_1 {
      color: #dc3545;
    }
    &.token_2 {
      color: #4a8cd2;
    }
  }
}
</style>
