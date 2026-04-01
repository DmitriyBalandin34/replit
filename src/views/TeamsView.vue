<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import * as bootstrap from 'bootstrap'

const teams = ref([])
const newTeam = ref({ name: '', description: '' })
const editTeam = ref({})
const teamAddImageUrl = ref('')
const teamPhotoRef = ref(null)


const stats = ref({
  total: 0,
})


async function TeamsPhotoChange() {
  teamAddImageUrl.value = URL.createObjectURL(teamPhotoRef.value.files[0])
}

async function fetchStats() {
  const response = await axios.get('/api/teams/stats/')
  stats.value = response.data
}

async function fetchTeams() {
  const response = await axios.get('/api/teams/')
  teams.value = response.data
  fetchStats()
}

const imageModalSrc = ref(null)


async function addTeam() {
  const formData = new FormData()
  formData.append('name', newTeam.value.name)
  formData.append('description', newTeam.value.description)
  formData.append('image', teamPhotoRef.value.files[0])


  await axios.post('/api/teams/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  newTeam.value = { name: '', description: '' }
  
  fetchTeams()
}

function openEditModal(team) {
  editTeam.value = { ...team }
  new bootstrap.Modal(document.getElementById('editModal')).show()
}

function openImageModal(src) {
  imageModalSrc.value = src
  const modal = new bootstrap.Modal(document.getElementById('TeamImageModal'))
  modal.show()
}

async function updateTeam() {
  await axios.put(`/api/teams/${editTeam.value.id}/`, editTeam.value)
  fetchTeams()
}

async function deleteTeam(id) {
  if (confirm('Удалить команду?')) {
    await axios.delete(`/api/teams/${id}/`)
    fetchStats()
    fetchTeams()
  }
}

onMounted(fetchTeams)
</script>

<template>
  <div class="container mt-3">
    <h2>Управление командами</h2>

    <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Статистика команд</h5>
        <div class="row text-center">
          <div class="col">
            <div class="fs-4 fw-bold">{{ stats.total }}</div>
            <div class="text-muted">Всего команд</div>
          </div>
        </div>
      </div>
    </div>


    <!-- Форма добавления -->
    <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Добавить команду</h5>
        <div class="row g-2">
          <div class="col-auto">
            <input v-model="newTeam.name" class="form-control" placeholder="Название">
          </div>
          <div class="col-auto">
            <input v-model="newTeam.description" class="form-control" placeholder="Описание">
          </div>
            <div class="col-auto">
                <input class="form-control" type="file" ref="teamPhotoRef" @change="TeamsPhotoChange">
            </div>
            <div class="col-auto">
              <img :src="teamAddImageUrl" alt="" style="max-height: 100px;">
            </div>
          <div class="col-auto">
            <button @click="addTeam" class="btn btn-primary">Добавить</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Список команд -->
    <div class="list-group">
      <div v-for="team in teams" :key="team.id" class="list-group-item d-flex justify-content-between align-items-center">
        <div v-show="team.image">
              <img :src="team.image" alt="" style="max-height: 100px; cursor:pointer;" @click="openImageModal(team.image)">
        </div>
        <div>
          <strong>{{ team.name }}</strong>
          <div class="text-muted small">
            Описание: {{ team.description || '—' }}
          </div>
        </div>
        <div>
          <button @click="openEditModal(team)" class="btn btn-sm btn-warning me-2">Ред</button>
          <button @click="deleteTeam(team.id)" class="btn btn-sm btn-danger">×</button>
        </div>
      </div>
    </div>

    <div class="modal fade" id="TeamImageModal" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-body p-0 position-relative">
            <img v-if="imageModalSrc" :src="imageModalSrc" class="img-fluid w-100" style="object-fit:contain; max-height:80vh;" alt="preview">
          </div>
        </div>
      </div>
    </div>


    <!-- Модальное окно редактирования -->
    <div class="modal fade" id="editModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Редактировать команду</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Название</label>
              <input v-model="editTeam.name" class="form-control">
            </div>
            <div class="mb-3">
              <label class="form-label">Описание</label>
              <input v-model="editTeam.description" class="form-control">
            </div>
            <div class="mb-3">
              <input class="form-control" type="file" ref ="teamPicturesRef" @change="TeamsPhotoChange">
            </div>
            <div class="mb-3">
              <img :src="teamAddImageUrl" alt="" style="max-height: 100px;">
             </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
            <button type="button" class="btn btn-primary" data-bs-dismiss="modal" @click="updateTeam">Сохранить</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>