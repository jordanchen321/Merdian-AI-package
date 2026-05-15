/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      keyframes: {
        'nce-chat-message': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'nce-chat-message': 'nce-chat-message 0.42s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
}
