<script>
import { defineComponent } from 'vue'
import MainNavbar from '~/components/main-navbar.vue'
import MainFooter from '~/components/main-footer.vue'

export default defineComponent({
  name: 'DefaultLayout',
  components: { MainNavbar, MainFooter },
})
</script>

<template>
  <div>
    <MainNavbar />
    <div class="container main-container">
      <slot />
    </div>
    <MainFooter />
  </div>
</template>
