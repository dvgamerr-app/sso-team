import { config } from '@fortawesome/fontawesome-svg-core'
import { h } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import {
  faArrowsRotate,
  faCircleCheck,
  faRightFromBracket,
  faRightToBracket,
  faTriangleExclamation,
  faUpRightFromSquare,
} from '@fortawesome/free-solid-svg-icons'

config.autoAddCss = false
const icons = new Map(
  [
    faArrowsRotate,
    faCircleCheck,
    faRightFromBracket,
    faRightToBracket,
    faTriangleExclamation,
    faUpRightFromSquare,
  ].map((icon) => [icon.iconName, icon]),
)

export default defineNuxtPlugin(({ vueApp }) => {
  const SsoIcon = (_, { attrs }) => {
    const { icon, ...options } = attrs
    const name =
      typeof icon === 'string' ? icon.split(' ').at(-1).replace(/^fa-/, '') : ''
    return h(FontAwesomeIcon, { ...options, icon: icons.get(name) })
  }
  SsoIcon.inheritAttrs = false
  // eslint-disable-next-line vue/multi-word-component-names
  vueApp.component('Fa', SsoIcon)
})
