import { createRouter, createWebHistory } from 'vue-router';
import GamesView from '@/views/GamesView.vue';
import PlayerView from '@/views/PlayerView.vue';
import HallView from '@/views/HallView.vue';
import TeamsView from '@/views/TeamsView.vue';
import RefereeView from '@/views/RefereeView.vue';
import LoginView from '@/views/LoginView.vue';

const routes = [
  { path: '/', redirect: '/games' },
  { path: '/games', component: GamesView },
  { path: '/players', component: PlayerView },
  { path: '/halls', component: HallView },
  { path: '/teams', component: TeamsView },
  { path: '/referee', component: RefereeView },
  { path: '/login', component: LoginView },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
