import { createApp } from "vue";
const studio = location.pathname.replace(/\/$/, "") === "/studio";
if (studio) document.title = "BrickLab Studio";
const page = studio ? import("./ui/Studio.vue") : import("./App.vue");
page.then(({ default: App }) => createApp(App).mount("#app"));
