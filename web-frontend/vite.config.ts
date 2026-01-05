export default {
    base: '/web/',
    build: {
        rollupOptions: {
            input: {
                main: 'index.html',
                logs: 'logs/index.html'
            }
        }
    }
};
