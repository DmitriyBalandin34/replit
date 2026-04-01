

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import * as bootstrap from 'bootstrap'

const games = ref([])
const referees = ref([])
const teams = ref([])
const halls = ref([])
const stats = ref({
  total: 0,
  active: 0,
  completed: 0,
})

const newGame = ref({
  referee: null,
  home_team: null,
  away_team: null,
  hall: null,
  date: '',
  status: 'active'
})

const editGame = ref({})

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('ru-RU')
}

function getAwayTeam(game) {
    const awayTeam = teams.value.find(t => t.id === game.away_team)
    return awayTeam ? awayTeam.name : '—'
}

function getHomeTeam(game) {
    const homeTeam = teams.value.find(t => t.id === game.home_team)
    return homeTeam ? homeTeam.name : '—'
}

function getRefereeName(game) {
  if (!game) return ''
  if (game.referee && typeof game.referee === 'object') {
    return game.referee.full_name || game.referee.email || game.referee.id
  }
  const referee = referees.value.find(c => c.id === game.referee)
  return referee ? (referee.full_name || referee.email || referee.id) : game.referee || ''
}

async function fetchStats() {
  const response = await axios.get('/api/games/stats/')
  stats.value = response.data
}

async function fetchGames() {
  const response = await axios.get('/api/games/')
  games.value = response.data
}
async function fetchTeams() {
  const response = await axios.get('/api/teams/')
  teams.value = response.data
}
async function fetchReferees() {
  const response = await axios.get('/api/referees/')
  referees.value = response.data
}
async function fetchHalls() {
  const response = await axios.get('/api/halls/')
  halls.value = response.data
}

async function loadData() {
  await fetchGames()
  await fetchTeams()
  await fetchReferees()
  await fetchHalls()
  await fetchStats()
}

function getHallName(game) {
    const hall = halls.value.find(h => h.id === game.hall)
    return hall ? hall.name : '—'
}


async function addGame() {
  const payload = {
    referee: newGame.value.referee,
    home_team: newGame.value.home_team,
    away_team: newGame.value.away_team,
    date: new Date(newGame.value.date).toISOString(),
    status: newGame.value.status,
    hall: newGame.value.hall
  }

  await axios.post('/api/games/', payload)
newGame.value = {
  referee: referees.value[0]?.id || null,
  home_team: null,
  away_team: null,
  hall: null,
  date: '',
  status: 'active'
}
  await loadData()
  await fetchStats()
}

function openEditModal(game) {
  editGame.value = { ...game }
  new bootstrap.Modal(document.getElementById('editModal')).show()
}


async function updateGame() {
  const payload = {
    referee: editGame.value.referee,
    home_team: editGame.value.home_team,
    away_team: editGame.value.away_team,
    date: new Date(editGame.value.date).toISOString(),
    status: editGame.value.status,
    hall: editGame.value.hall
  }
  await axios.put(`/api/games/${editGame.value.id}/`, payload)
  await loadData()
  await fetchStats()
}


async function deleteGame(id) {
  if (confirm('Удалить игру?')) {
    await axios.delete(`/api/games/${id}/`)
    await loadData()
  }
}

onMounted(loadData)
</script>
<template>



  <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Статистика игр</h5>
        <div class="row text-center">
          <div class="col">
            <div class="fs-4 fw-bold">{{ stats.total }}</div>
            <div class="text-muted">Всего игр</div>
          </div>
          <div class="col">
            <div class="fs-4 fw-bold">{{ stats.active }}</div>
            <div class="text-muted">Активные игры</div>
          </div>
          <div class="col">
            <div class="fs-4 fw-bold">{{ stats.completed }}</div>
            <div class="text-muted">Завершенные игры</div>
          </div>
        </div>
      </div>
    </div>


    <!-- Форма добавления -->
    <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Добавить игру</h5>
        <div class="row g-2">
          <div class="col">
            <select v-model="newGame.referee" class="form-select" placeholder="Судья">
              <option v-for="referee in referees" :value="referee.id" :key="referee.id">
                {{ referee.full_name }}
              </option>
            </select>
          </div>
          <div class="col">
            <select v-model="newGame.away_team" class="form-select" placeholder="Гостевая команда">
              <option v-for="team in teams" :value="team.id" :key="team.id">
                {{ team.name }}
              </option>
            </select>
          </div>
          <div class="col-auto">
            <select v-model="newGame.home_team" class="form-select" placeholder="Принимающая команда">
              <option v-for="team in teams" :value="team.id" :key="team.id">
                {{ team.name }}
              </option>
            </select>
          </div>
          <div class="col-auto">
            <input type="datetime-local" v-model="newGame.date" class="form-control" placeholder="Начало">
          </div>

          <div class="col-auto">
            <select v-model="newGame.status" class="form-select" placeholder="Статус">
              <option value="planned">Запланирована</option>
              <option value="active">В процессе</option>
              <option value="completed">Завершена</option>
              <option value="canceled">Отменена</option>
            </select>
          </div>
          <div class="col">
            <select v-model="newGame.hall" class="form-select" placeholder="Зал">
              <option v-for="hall in halls" :value="hall.id" :key="hall.id">
                {{ hall.name }}
              </option>
            </select>
          </div>
          <div class="col-auto">
            <button @click="addGame" class="btn btn-primary">Добавить</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Список игр -->
    <div class="list-group">
      <div v-for="game in games" :key="game.id" class="list-group-item d-flex justify-content-between align-items-center">
        <!-- Контейнер для изображения и текста (слева) -->
        <div class="d-flex align-items-center" style="gap: 10px;">
          <div class="flex-grow-1" style="min-width: 0;">
            <div class="text-muted small d-flex flex-wrap gap-2">
              <span>Судья: {{ getRefereeName(game) }}</span>
              <span>Начало: {{ formatDate(game.date) }}</span>
              <span>Статус: {{ game.status }}</span>
              <span>Зал: {{ getHallName(game) }}</span>
            </div>
            <div class="mt-1">
              <strong>{{ getHomeTeam(game) }} vs {{ getAwayTeam(game) }}</strong>
            </div>
          </div>
        </div>
        <!-- Кнопки управления (справа) -->
        <div>
          <button @click="openEditModal(game)" class="btn btn-sm btn-warning me-2">Ред</button>
          <button @click="deleteGame(game.id)" class="btn btn-sm btn-danger">×</button>
        </div>
      </div>
    </div>

    <div>
      <a href="/api/games/excel_unload/" class="btn" download>
        Выгрузить в Excel
      </a>
    </div>

    <!-- Модальное окно редактирования -->
    <div class="modal fade" id="editModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Редактировать игру</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Судья</label>
              <select v-model="editGame.referee" class="form-select">
                <option v-for="referee in referees" :value="referee.id" :key="referee.id">
                  {{ referee.full_name || referee.email || referee.id }}
                </option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">Принимающая команда</label>
              <select v-model="editGame.home_team" class="form-select">
                <option v-for="team in teams" :value="team.id" :key="team.id">
                  {{ team.name }}
                </option>
              </select>
            </div>
          <div class="mb-3">
            <label class="form-label">Зал</label>
            <select v-model="editGame.hall" class="form-select" placeholder="Зал">
              <option v-for="hall in halls" :value="hall.id" :key="hall.id">
                {{ hall.name }}
              </option>
            </select>
          </div>
            <div class="mb-3">
              <label class="form-label">Гостевая команда</label>
              <select v-model="editGame.away_team" class="form-select">
                <option v-for="team in teams" :value="team.id" :key="team.id">
                  {{ team.name }}
                </option>
              </select>
            </div>
          <div class="mb-3">
            <input type="datetime-local" v-model="editGame.date" class="form-control" placeholder="Начало">
          </div>
            <div class="mb-3">
              <label class="form-label">Статус</label>
              <select v-model="editGame.status" class="form-select">
                <option value="active">active</option>
                <option value="completed">completed</option>
                <option value="canceled">canceled</option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
            <button type="button" class="btn btn-primary" data-bs-dismiss="modal" @click="updateGame">Сохранить</button>
          </div>
        </div>
      </div>
    </div>
</template>