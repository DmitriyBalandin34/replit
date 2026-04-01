<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import * as bootstrap from 'bootstrap'

const halls = ref([])
const newHall = ref({ name: '', capacity: '', city: '' , address: ''})
const editHall = ref({})
const hallAddImageUrl = ref('')
const hallPhotoRef = ref(null)


const stats = ref({
  total: 0,
  total_capacity: 0,
})

async function HallPhotoChange() {
  hallAddImageUrl.value = URL.createObjectURL(hallPhotoRef.value.files[0])
}

async function fetchStats() {
  const response = await axios.get('/api/halls/stats/')
  stats.value = response.data
}

async function fetchHalls() {
  const response = await axios.get('/api/halls/')
  halls.value = response.data
  fetchStats()
}

const imageModalSrc = ref(null)


async function addHall() {
  const formData = new FormData()
  formData.append('name', newHall.value.name)
  formData.append('capacity', newHall.value.capacity)
  formData.append('city', newHall.value.city)
  formData.append('address', newHall.value.address)
  formData.append('image', hallPhotoRef.value.files[0])

  await axios.post('/api/halls/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  newHall.value = { name: '', capacity: '', city: '', address: '' }

  fetchHalls()
}

function openEditModal(hall) {
  editHall.value = { ...hall }
  new bootstrap.Modal(document.getElementById('editModal')).show()
}

function openImageModal(src) {
  imageModalSrc.value = src
  const modal = new bootstrap.Modal(document.getElementById('HallImageModal'))
  modal.show()
}

async function updateHall() {
  await axios.put(`/api/halls/${editHall.value.id}/`, editHall.value)
  fetchHalls()
}

async function deleteHall(id) {
  if (confirm('Удалить зал?')) {
    await axios.delete(`/api/halls/${id}/`)
    fetchStats()
    fetchHalls()
  }
}

onMounted(fetchHalls)
</script>

<template>
  <div class="container mt-3">
    <h2>Управление залами</h2>

<div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Статистика игр</h5>
        <div class="row text-center">
          <div class="col">
            <div class="fs-4 fw-bold">{{ stats.total }}</div>
            <div class="text-muted">Всего игр</div>
          </div>
          <div class="col">
            <div class="fs-4 fw-bold">{{ stats.total_capacity }}</div>
            <div class="text-muted">Общая вместимость</div>
          </div>
        </div>
      </div>
    </div>


    <!-- Форма добавления -->
    <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Добавить зал</h5>
        <div class="row g-2">
          <div class="col-auto">
            <input v-model="newHall.name" class="form-control" placeholder="Название">
          </div>
          <div class="col-auto">
            <input v-model="newHall.capacity" class="form-control" placeholder="Вместимость">
          </div>
          <div class="col-auto">
            <input v-model="newHall.address" class="form-control" placeholder="Адрес">
          </div>
          <div class="col-auto">
            <input v-model="newHall.city" class="form-control" placeholder="Город">
          </div>
            <div class="col-auto">
                <input class="form-control" type="file" ref="hallPhotoRef" @change="HallPhotoChange">
            </div>
            <div class="col-auto">
              <img :src="hallAddImageUrl" alt="" style="max-height: 100px;">
            </div>
          <div class="col-auto">
            <button @click="addHall" class="btn btn-primary">Добавить</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Список залов -->
    <div class="list-group">
      <div v-for="hall in halls" :key="hall.id" class="list-group-item d-flex justify-content-between align-items-center">
        <div v-show="hall.image">
              <img :src="hall.image" alt="" style="max-height: 100px; cursor:pointer;" @click="openImageModal(hall.image)">
        </div>
        <div>
          <strong>{{ hall.name }}</strong>
          <div class="text-muted small">
            Описание: {{ hall.description || '—' }}, Вместимость: {{ hall.capacity || '—' }}, Адрес: {{ hall.address || '—' }}
          </div>
        </div>
        <div>
          <button @click="openEditModal(hall)" class="btn btn-sm btn-warning me-2">Ред</button>
          <button @click="deleteHall(hall.id)" class="btn btn-sm btn-danger">×</button>
        </div>
      </div>
    </div>



    <div class="modal fade" id="HallImageModal" tabindex="-1">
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
            <h5 class="modal-title">Редактировать зал</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Название</label>
              <input v-model="editHall.name" class="form-control">
            </div>
            <div class="mb-3">
              <label class="form-label">Описание</label>
              <input v-model="editHall.description" class="form-control">
            </div>
            <div class="mb-3">
              <label class="form-label">Вместимость</label>
              <input v-model="editHall.capacity" class="form-control">
            </div>
            <div class="mb-3">
              <label class="form-label">Адрес</label>
              <input v-model="editHall.address" class="form-control">
            </div>
            <div class="mb-3">
              <input class="form-control" type="file" ref ="hallPicturesRef" @change="HallPhotoChange">
            </div>
            <div class="mb-3">
              <img :src="hallAddImageUrl" alt="" style="max-height: 100px;">
             </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
            <button type="button" class="btn btn-primary" data-bs-dismiss="modal" @click="updateHall">Сохранить</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>