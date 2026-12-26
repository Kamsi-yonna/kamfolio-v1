<template>
    <div>
        <div class="my-6 mt-20 items-center space-y-3">
            <div class="h-2 w-2 rounded-full bg-primary"></div>
            <h2 class="uppercase text-[13px] font-semibold text-gray-900 dark:text-gray-400">
                If you like my work, feel free to hit me up for a project collab or even just a chat!
                <br />
                Let's make things happen together! 🚀
            </h2>
            <button class="btn-black text-xs py-2 font-semibold" type="button" @click="dialog?.showModal()">
                Send an Email &#8599;
            </button>
        </div>

        <dialog ref="dialog" aria-labelledby="contact-title" class="contact-dialog" @click.self="dialog?.close()" @close="startOver">
            <div class="divide-y divide-gray-100 dark:divide-gray-800">
                <div class="flex items-center justify-between px-4 py-5 sm:px-6">
                    <h3 id="contact-title" class="text-base font-semibold leading-6 text-gray-900 dark:text-white">
                        Leave a message
                    </h3>
                    <button class="-my-1 p-1.5 rounded-md bg-gray-50 ring-1 ring-inset ring-gray-300 text-gray-700 hover:bg-gray-100 dark:bg-gray-800 dark:ring-gray-700 dark:text-gray-200"
                        type="button" @click="dialog?.close()">
                        <Icon aria-hidden="true" class="size-5 block" name="heroicons:x-mark-20-solid" />
                        <span class="sr-only">Close</span>
                    </button>
                </div>

                <div class="px-4 py-5 sm:p-6">
                    <div v-if="status === 'sent'" ref="thanks" class="max-w-sm mx-auto py-8 outline-none" tabindex="-1">
                        <p class="text-lg font-semibold text-gray-900 dark:text-white">Got it, {{ firstName }}.</p>
                        <p class="mt-2 text-sm text-gray-600 dark:text-gray-400">Your message is with me. I'll write back to {{ email }}.</p>
                        <button class="btn-black mt-6 px-3.5 py-2.5" type="button" @click="dialog?.close()">Close</button>
                    </div>

                    <form v-else class="max-w-sm mx-auto" @submit.prevent="send">
                        <div class="mb-5">
                            <label class="label-input" for="name">
                                Your name
                            </label>
                            <input id="name" v-model="name" autocomplete="name" class="form-input" maxlength="100" placeholder="John Doe" required type="text" />
                        </div>
                        <div class="mb-5">
                            <label class="label-input" for="email">
                                Your email
                            </label>
                            <input id="email" v-model="email" autocomplete="email" class="form-input" maxlength="200" placeholder="example@email.com" required type="email" />
                        </div>
                        <div class="mb-5">
                            <label class="label-input" for="message">
                                Your message
                            </label>
                            <textarea id="message" v-model="message" class="form-input" maxlength="5000" placeholder="Leave a message..." required
                                rows="4"></textarea>
                        </div>

                        <!-- People don't see this one. Spam robots fill it in, and Netlify then drops the message -->
                        <div aria-hidden="true" class="absolute -left-[9999px]">
                            <label for="website">Leave this empty</label>
                            <input id="website" v-model="website" autocomplete="off" tabindex="-1" type="text" />
                        </div>

                        <button class="btn-black px-3.5 py-2.5 disabled:opacity-60" :disabled="status === 'sending'" type="submit">
                            <template v-if="status === 'sending'">Sending…</template>
                            <template v-else>Send &rarr;</template>
                        </button>
                        <p v-if="problem" class="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">{{ problem }}</p>
                    </form>
                </div>

                <div class="px-4 py-4 sm:px-6 text-sm font-light leading-6 text-gray-900 dark:text-white">
                    I will definitely respond within 24 hours.
                </div>
            </div>
        </dialog>
    </div>
</template>

<script setup lang="ts">
const dialog = ref<HTMLDialogElement | null>(null)
const thanks = ref<HTMLElement>()

const name = ref('')
const email = ref('')
const message = ref('')
const website = ref('')
const status = ref<'writing' | 'sending' | 'sent'>('writing')
const problem = ref('')
const firstName = computed(() => name.value.trim().split(/\s+/)[0])

// Netlify keeps the message and emails it. It only knows the fields that are in public/contact-form.html too
const send = async () => {
    if (status.value === 'sending')
        return
    problem.value = ''
    if (import.meta.dev) {
        problem.value = 'Messages only send on the live site.'
        return
    }

    status.value = 'sending'
    try {
        const response = await fetch('/contact-form.html', {
            method: 'POST',
            body: new URLSearchParams({
                'form-name': 'contact',
                'subject': `${name.value.trim()} wrote to you on kamsiyonna.com`,
                'name': name.value.trim(),
                'email': email.value.trim(),
                'message': message.value.trim(),
                'website': website.value
            }),
            signal: AbortSignal.timeout(15000)
        })
        if (!response.ok)
            throw new Error(`Netlify answered ${response.status}`)
        status.value = 'sent'
        await nextTick()
        thanks.value?.focus()
    }
    catch {
        status.value = 'writing'
        problem.value = 'That didn’t send. Your message is still here, so please try again.'
    }
}

// An empty form for the next message. One that wasn't sent yet stays, in case the window was closed by accident
const startOver = () => {
    problem.value = ''
    if (status.value !== 'sent')
        return
    message.value = ''
    status.value = 'writing'
}
</script>
