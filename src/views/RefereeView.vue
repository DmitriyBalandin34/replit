<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import * as bootstrap from 'bootstrap'

const referees = ref([])
const newReferee = ref({ full_name: '', email: '', phone: '' })
const editReferee = ref({})

const stats = ref({
  total: 0,

})

async function fetchStats() {
  const response = await axios.get('/api/referees/stats/')
  stats.value = response.data
}


function formatDate(dateString) {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleDateString('ru-RU')
}

async function fetchReferees() {
  const response = await axios.get('/api/referees/')
  referees.value = response.data
  fetchStats()
}

async function addReferee() {
  await axios.post('/api/referees/', newReferee.value)
  newReferee.value = { full_name: '', email: '', phone: '' }
  fetchReferees()
}

function openEditModal(referee) {
  editReferee.value = { ...referee }
  new bootstrap.Modal(document.getElementById('editModal')).show()
}

async function updateReferee() {
  await axios.put(`/api/referees/${editReferee.value.id}/`, editReferee.value)
  fetchReferees()
}

async function deleteReferee(id) {
  if (confirm('Удалить судью?')) {
    await axios.delete(`/api/referees/${id}/`)
    fetchReferees()
  }
}

onMounted(fetchReferees)
</script>


<template>
  <div class="container mt-3">
    <h2>Управление судьями</h2>

      <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Статистика пользователей</h5>
        <div class="row text-center">
          <div class="col">
            <div class="fs-4 fw-bold">{{ stats.total }}</div>
            <div class="text-muted">Всего пользователей</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Форма добавления -->
    <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Добавить судью</h5>
        <div class="row g-2">
          <div class="col">
            <input v-model="newReferee.full_name" class="form-control" placeholder="ФИО">
          </div>
          <div class="col">
            <input v-model="newReferee.email" class="form-control" placeholder="Email">
          </div>
          <div class="col">
            <input v-model="newReferee.phone" class="form-control" placeholder="Телефон">
          </div>
          <div class="col-auto">
            <button @click="addReferee" class="btn btn-primary">Добавить</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Список судей -->
    <div class="list-group">
      <div v-for="referee in referees" :key="referee.id" class="list-group-item d-flex justify-content-between align-items-center">
        <div>
          <strong>{{ referee.full_name }}</strong>
          <div class="text-muted small">
            Email: {{ referee.email }} • Телефон: {{ referee.phone || '—' }} • Создан: {{ formatDate(referee.created_at) }}
          </div>
        </div>
        <div>
          <button @click="openEditModal(referee)" class="btn btn-sm btn-warning me-2">Ред</button>
          <button @click="deleteReferee(referee.id)" class="btn btn-sm btn-danger">×</button>
        </div>
      </div>
    </div>

    <!-- Модальное окно редактирования -->
    <div class="modal fade" id="editModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Редактировать судью</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">ФИО</label>
              <input v-model="editReferee.full_name" class="form-control">
            </div>
            <div class="mb-3">
              <label class="form-label">Email</label>
              <input v-model="editReferee.email" class="form-control">
            </div>
            <div class="mb-3">
              <label class="form-label">Телефон</label>
              <input v-model="editReferee.phone" class="form-control">
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
            <button type="button" class="btn btn-primary" data-bs-dismiss="modal" @click="updateReferee">Сохранить</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>