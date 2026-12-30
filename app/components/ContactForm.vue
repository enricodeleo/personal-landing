<template>
  <section :id="labels.anchor" class="contact-form scroll-mt-6" :aria-labelledby="`${labels.anchor}-title`">
    <h3 :id="`${labels.anchor}-title`">{{ labels.title }}</h3>
    <p>{{ labels.intro }}</p>

    <!-- Without a webhook the form could not deliver anything, so offer email instead -->
    <a v-if="!webhookUrl" :href="mailtoUrl" :class="buttonClass">{{ labels.emailButton }}</a>

    <div
      v-else-if="state === 'success'"
      ref="successPanel"
      role="status"
      tabindex="-1"
      class="rounded-md bg-green-50 p-4 text-green-800 dark:bg-green-900/20 dark:text-green-200"
    >
      <strong class="block">{{ labels.successTitle }}</strong>
      <span>{{ labels.successBody }}</span>
    </div>

    <form v-else ref="formElement" class="space-y-5" novalidate @focusin.once="trackStart" @submit.prevent="handleSubmit">
      <div class="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label for="contact-website-field">Leave this field empty</label>
        <input id="contact-website-field" v-model="honeypot" type="text" tabindex="-1" autocomplete="off" data-lpignore="true">
      </div>

      <div v-for="field in textFields" :key="field.name">
        <label :for="`contact-${field.name}`" :class="labelClass">{{ field.label }}</label>
        <input
          :id="`contact-${field.name}`"
          v-model="form[field.name]"
          :type="field.type"
          :name="field.name"
          :autocomplete="field.autocomplete"
          :required="field.required"
          :maxlength="200"
          :class="[inputClass, errors[field.name] ? invalidClass : validClass]"
          :aria-invalid="Boolean(errors[field.name])"
          :aria-describedby="errors[field.name] ? `contact-${field.name}-error` : undefined"
          @input="errors[field.name] = ''"
        >
        <span v-if="errors[field.name]" :id="`contact-${field.name}-error`" :class="errorClass">{{ errors[field.name] }}</span>
      </div>

      <div>
        <label for="contact-message" :class="labelClass">{{ labels.message }}</label>
        <textarea
          id="contact-message"
          v-model="form.message"
          name="message"
          rows="5"
          maxlength="5000"
          required
          :class="[inputClass, errors.message ? invalidClass : validClass]"
          :aria-invalid="Boolean(errors.message)"
          :aria-describedby="errors.message ? 'contact-message-error' : 'contact-message-help'"
          @input="errors.message = ''"
        />
        <span v-if="errors.message" id="contact-message-error" :class="errorClass">{{ errors.message }}</span>
        <span v-else id="contact-message-help" class="mt-1 block text-sm text-gray-600 dark:text-gray-300">{{ labels.messageHelp }}</span>
      </div>

      <div>
        <label for="contact-timeframe" :class="labelClass">{{ labels.timeframe }}</label>
        <select id="contact-timeframe" v-model="form.timeframe" name="timeframe" :class="[inputClass, validClass, 'cursor-pointer']">
          <option value="">{{ labels.timeframeEmpty }}</option>
          <option v-for="option in labels.timeframes" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </div>

      <div v-if="state === 'error'" role="alert" class="rounded-md bg-red-50 p-4 text-red-800 dark:bg-red-900/20 dark:text-red-200">
        {{ labels.serverError }}
        <a :href="mailtoUrl" class="font-bold underline underline-offset-4">{{ labels.emailInstead }}</a>
      </div>

      <div class="text-sm text-gray-600 dark:text-gray-300">
        {{ labels.privacy }}
        <NuxtLink :to="localizedContentPath('privacy-policy', locale)" target="_blank" rel="noopener" class="underline decoration-dotted underline-offset-4">Privacy Policy</NuxtLink>.
      </div>

      <button type="submit" :disabled="state === 'loading'" :aria-busy="state === 'loading'" :class="buttonClass">
        {{ state === 'loading' ? labels.sending : labels.submit }}
      </button>
    </form>
  </section>
</template>

<script setup lang="ts">
import { v4 as uuidv4 } from 'uuid'

type TextFieldName = 'name' | 'email' | 'company'
type FormState = 'idle' | 'loading' | 'success' | 'error'

const CONTACT_EMAIL = 'hello@enricodeleo.com'
const REQUEST_TIMEOUT_MS = 15_000

const props = withDefaults(defineProps<{
  locale?: ContentLocale
}>(), {
  locale: 'it',
})

const webhookUrl = useRuntimeConfig().public.n8nContactWebhookUrl
const trackEvent = useTrackEvent()

const labels = computed(() => props.locale === 'en'
  ? {
      anchor: 'contact',
      title: 'Tell me about your project',
      intro: 'A few lines are enough: what you want to achieve and what is in the way.',
      name: 'Name',
      email: 'Email',
      company: 'Company (optional)',
      message: 'What do you need help with?',
      messageHelp: 'Context, goal, and constraints, if you already know them.',
      timeframe: 'When would you like to start? (optional)',
      timeframeEmpty: 'Select a timeframe',
      timeframes: [
        { value: 'asap', label: 'As soon as possible' },
        { value: '1-3-months', label: 'Within 1 to 3 months' },
        { value: '3-months-plus', label: 'In more than 3 months' },
        { value: 'exploring', label: 'I am still exploring' },
      ],
      privacy: 'I use this data only to reply to you. This does not subscribe you to the newsletter. Details in the',
      submit: 'Send your request',
      sending: 'Sending...',
      successTitle: 'Request sent.',
      successBody: 'I will reply to the email address you provided.',
      serverError: 'Your request was not sent. What you wrote is still here: try again, or',
      emailInstead: 'write to me by email',
      emailButton: 'Write to me by email',
      emailSubject: 'Project request',
      required: 'Fill in this field',
      invalidEmail: 'Enter a valid email address',
    }
  : {
      anchor: 'contatti',
      title: 'Parlami del tuo progetto',
      intro: 'Bastano poche righe: cosa vuoi ottenere e cosa ti sta bloccando.',
      name: 'Nome',
      email: 'Email',
      company: 'Azienda (facoltativo)',
      message: 'Su cosa ti serve una mano?',
      messageHelp: 'Contesto, obiettivo e vincoli, se li conosci già.',
      timeframe: 'Quando vorresti iniziare? (facoltativo)',
      timeframeEmpty: 'Seleziona una tempistica',
      timeframes: [
        { value: 'asap', label: 'Il prima possibile' },
        { value: '1-3-months', label: 'Entro 1-3 mesi' },
        { value: '3-months-plus', label: 'Tra più di 3 mesi' },
        { value: 'exploring', label: 'Sto ancora valutando' },
      ],
      privacy: 'Uso questi dati solo per risponderti. Non ti iscrivo alla newsletter. Dettagli nella',
      submit: 'Invia la richiesta',
      sending: 'Invio in corso...',
      successTitle: 'Richiesta inviata.',
      successBody: 'Ti rispondo all\'indirizzo email che hai indicato.',
      serverError: 'La richiesta non è partita. Quello che hai scritto è ancora qui: riprova, oppure',
      emailInstead: 'scrivimi via email',
      emailButton: 'Scrivimi via email',
      emailSubject: 'Richiesta per un progetto',
      required: 'Compila questo campo',
      invalidEmail: 'Inserisci un indirizzo email valido',
    })

const textFields = computed<{ name: TextFieldName, label: string, type: string, autocomplete: string, required: boolean }[]>(() => [
  { name: 'name', label: labels.value.name, type: 'text', autocomplete: 'name', required: true },
  { name: 'email', label: labels.value.email, type: 'email', autocomplete: 'email', required: true },
  { name: 'company', label: labels.value.company, type: 'text', autocomplete: 'organization', required: false },
])

const labelClass = 'mb-1 block font-bold text-[#3c4858] dark:text-gray-200'
const inputClass = 'w-full min-h-11 rounded-md border bg-white px-4 py-3 text-[#3c4858] focus:outline-none focus:ring-2 dark:bg-gray-900 dark:text-gray-50'
const validClass = 'border-gray-500 focus:border-blue-500 focus:ring-blue-500'
const invalidClass = 'border-red-600 focus:border-red-600 focus:ring-red-600 dark:border-red-400'
const errorClass = 'mt-1 block text-sm text-red-700 dark:text-red-300'
const buttonClass = 'inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-md bg-gray-900 px-6 py-3 font-bold text-white transition-colors hover:bg-gray-700 active:bg-gray-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none sm:w-auto dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-300 dark:active:bg-gray-400'

const form = reactive({ name: '', email: '', company: '', message: '', timeframe: '' })
const errors = reactive({ name: '', email: '', company: '', message: '' })
const honeypot = ref('')
const state = ref<FormState>('idle')
const formElement = ref<HTMLFormElement | null>(null)
const successPanel = ref<HTMLElement | null>(null)

// Kept across retries so the workflow can discard duplicates
let requestId = ''
let loadedAt = 0

onMounted(() => {
  requestId = uuidv4()
  loadedAt = Date.now()
})

const mailtoUrl = computed(() => {
  const body = [form.message, form.name, form.company].filter(Boolean).join('\n\n')
  const query = [`subject=${encodeURIComponent(labels.value.emailSubject)}`]
  if (body) query.push(`body=${encodeURIComponent(body)}`)
  return `mailto:${CONTACT_EMAIL}?${query.join('&')}`
})

function trackStart() {
  trackEvent('contact_form_start', { locale: props.locale })
}

function validate() {
  errors.name = form.name.trim() ? '' : labels.value.required
  errors.message = form.message.trim() ? '' : labels.value.required
  if (!form.email.trim()) errors.email = labels.value.required
  else errors.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ? '' : labels.value.invalidEmail

  return !errors.name && !errors.email && !errors.message
}

async function handleSubmit() {
  if (state.value === 'loading') return

  if (!validate()) {
    await nextTick()
    formElement.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }

  state.value = 'loading'

  try {
    await $fetch(webhookUrl, {
      method: 'POST',
      timeout: REQUEST_TIMEOUT_MS,
      body: {
        type: 'contact',
        request_id: requestId,
        locale: props.locale,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        company: form.company.trim(),
        message: form.message.trim(),
        timeframe: form.timeframe,
        website_field: honeypot.value,
        timestamp: loadedAt,
      },
    })
  } catch {
    state.value = 'error'
    return
  }

  state.value = 'success'
  trackEvent('generate_lead', { form: 'contact', locale: props.locale })
  await nextTick()
  successPanel.value?.focus()
}
</script>
