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

        <dialog ref="dialog" aria-labelledby="contact-title" class="contact-dialog" @click.self="dialog?.close()">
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
                    <form class="max-w-sm mx-auto">
                        <div class="mb-5">
                            <label class="label-input" for="name">
                                Your name
                            </label>
                            <input id="name" class="form-input" placeholder="John Doe" required type="text" />
                        </div>
                        <div class="mb-5">
                            <label class="label-input" for="email">
                                Your email
                            </label>
                            <input id="email" class="form-input" placeholder="example@email.com" required type="email" />
                        </div>
                        <div class="mb-5">
                            <label class="label-input" for="message">
                                Your message
                            </label>
                            <textarea id="message" class="form-input" placeholder="Leave a message..." required
                                rows="4"></textarea>
                        </div>

                        <button class="btn-black px-3.5 py-2.5" type="submit">
                            Send &rarr;
                        </button>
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
</script>
