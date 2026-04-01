

  <script setup>
  import { ref, onMounted } from 'vue'
  import axios from 'axios'
  import * as bootstrap from 'bootstrap'
  import { useUserStore } from '../stores/user_info_store'
  import { storeToRefs } from 'pinia'
  const userStore = useUserStore()
  const { isAuthenticated, isStaff } = storeToRefs(userStore)

  const players = ref([])
  const teams = ref([])
  const stats = ref({
    count: 0,
    avg_height: 0,
  })
  const playerPhotoRef = ref(null)
  
  const playersAddImageUrl = ref()
  const newPlayer = ref({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    height: '',
    position: '',
    number: '',
    team: ''
})
  const editPlayer = ref({})

  async function exportToExcel() {
    const response = await axios.get('/api/players/excel_unload/', {
      responseType: 'blob'
    })
    response
  }

  const imageModalSrc = ref(null)

  async function fetchPlayers() {
    const response = await axios.get('/api/players/')
    players.value = response.data
  }

  async function fetchTeams() {
    const response = await axios.get('/api/teams/')
    teams.value = response.data
  }

  async function fetchStats() {
    const response = await axios.get('/api/players/stats/')
    stats.value = response.data
  }

  async function PlayersPhotoChange() {
    playersAddImageUrl.value = URL.createObjectURL(playerPhotoRef.value.files[0])
  }

  async function addPlayer() {
    const formData = new FormData()
    formData.append('image', playerPhotoRef.value.files[0])
    formData.append('first_name', newPlayer.value.first_name)
    formData.append('last_name', newPlayer.value.last_name)
    formData.append('date_of_birth', newPlayer.value.date_of_birth)
    formData.append('team', newPlayer.value.team)
    formData.append('height', newPlayer.value.height)
    formData.append('position', newPlayer.value.position)
    formData.append('number', newPlayer.value.number)

    await axios.post('/api/players/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    await fetchPlayers()
    await fetchStats()
  }

  function GetTeamName(teamId) {
    const team = teams.value.find(t => t.id === teamId)
    return team ? team.name : '—'
  }

  function openImageModal(src) {
    imageModalSrc.value = src
    const modal = new bootstrap.Modal(document.getElementById('playerImageModal'))
    modal.show()
  }

  function closeImageModal() {
    const modalEl = document.getElementById('playerImageModal')
    const inst = bootstrap.Modal.getInstance(modalEl)
    inst.hide()
    imageModalSrc.value = null
  }

  function openEditModal(player) {
    if (!isAuthenticated.value) {
    alert('Войдите в систему!')
    return
    }
    editPlayer.value = { ...player }
    new bootstrap.Modal(document.getElementById('editModal')).show()
  }

async function updatePlayer() {
  const formData = new FormData()
  formData.append('first_name', editPlayer.value.first_name)
  formData.append('last_name', editPlayer.value.last_name)
  formData.append('date_of_birth', editPlayer.value.date_of_birth)
  formData.append('height', editPlayer.value.height || '')
  formData.append('position', editPlayer.value.position)
  formData.append('number', editPlayer.value.number || '')
  formData.append('team', editPlayer.value.team)
  await axios.put(`/api/players/${editPlayer.value.id}/`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  await fetchPlayers()
  await fetchStats()
}


  async function deletePlayer(id) {
    if (!isAuthenticated.value) {
    alert('Необходимо войти в систему для удаления')
    return
  }
    if (confirm('Удалить игрока?')) {
      await axios.delete(`/api/players/${id}/`)
      await fetchPlayers()
      await fetchStats()
    }
  }

  onMounted(async () => {
    fetchPlayers()
    fetchTeams()
    fetchStats()
  })


  </script>
  <template>
    <div class="container mt-3">
      <h2>Управление игроками</h2>

      

      <!-- Статистика -->
 <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Статистика игроков</h5>
        <div class="row text-center">
          <div class="col">
            <div class="fs-4 fw-bold">{{ stats.count }}</div>
            <div class="text-muted">Всего игроков</div>
          </div>
          <div class="col">
            <div class="fs-4 fw-bold">{{ stats.avg_height }}</div>
            <div class="text-muted">Средний рост</div>
          </div>

        </div>
      </div>
    </div>


      <!-- Форма добавления -->
      <div class="card mb-3">
        <div class="card-body">
          <h5 class="card-title">Добавить игрока</h5>
          <div class="row g-2">
            <div>
              <input v-model="newPlayer.first_name" class="form-control" placeholder="Имя">
            </div>
            <div>
              <input v-model="newPlayer.last_name" class="form-control" placeholder="Фамилия">
            </div>
            <div class="col-auto">
              <input v-model="newPlayer.date_of_birth" class="form-control" placeholder="Дата рождения">
            </div>
            <div class="col-auto">
              <input v-model="newPlayer.height" class="form-control" placeholder="Рост в см">
            </div>
            <div class="col-auto">
              <input v-model="newPlayer.number" class="form-control" placeholder="Номер">
            </div>
            <div class="col-auto">
             <select v-model="newPlayer.position" class="form-select">
                <option value="PG">Разыгрывающий</option>
                <option value="SG">Атакующий защитник</option>
                <option value="SF">Лёгкий форвард</option>
                <option value="PF">Тяжёлый форвард</option>
                <option value="C">Центровой</option>
              </select>
            </div>
            <div class="col-auto">
              <select v-model="newPlayer.team" class="form-select">
                <option v-for="team in teams" 
                        :key="team.id" 
                        :value="team.id">
                  {{ team.name }}
                </option>
              </select>
            </div>
            <div class="col-auto">
                <input class="form-control" type="file" ref="playerPhotoRef" @change="PlayersPhotoChange">
            </div>
            <div class="col">
              <img :src="playersAddImageUrl" alt="" style="max-height: 100px;">
            </div>
            <div class="col-auto">
              <button @click="addPlayer" class="btn btn-primary">Добавить</button>
            </div>
          </div>
        </div>
      </div>



      <!--игроков-->
      <div class="list-group">
        <div v-for="player in players" :key="player.id" class="list-group-item d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center" style="gap: 10px;">
            <div v-show="player.image">
              <img :src="player.image" alt="" style="max-height: 100px; cursor:pointer;" @click="openImageModal(player.photo)">
            </div>
            <div>
              <strong>{{ player.first_name }} {{ player.last_name }}</strong>
              <div class="text-muted small">
                Дата рождения: {{ player.date_of_birth || '—' }}, Команда: {{ GetTeamName(player.team)}}
              </div>
              <div class="text-muted small">
                Позиция: {{ player.position }}, Номер: {{ player.number || '—' }}, Рост в см: {{player.height}}

              </div>
            </div>
          </div>
          <div>
            <button @click="openEditModal(player)" class="btn btn-sm btn-warning me-2">Ред</button>
            <button @click="deletePlayer(player.id)" class="btn btn-sm btn-danger">×</button>
          </div>
        </div>
      </div>


      <div>
        <a href="/api/players/excel_unload/" class="btn" download>
          Выгрузить в Excel
        </a>
      </div>


      <!-- Модальное окно для просмотра изображения  -->
      <div class="modal fade" id="playerImageModal" tabindex="-1">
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
              <h5 class="modal-title">Редактировать игрока</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">Имя</label>
                <input v-model="editPlayer.first_name" class="form-control">
              </div>
           <div class="mb-3">
                <label class="form-label">Фамилия</label>
                <input v-model="editPlayer.last_name" class="form-control">
              </div>
              <div class="mb-3">
                <label class="form-label">Дата рождения</label>
                <input v-model="editPlayer.date_of_birth" class="form-control">
              </div>
              <div class="col-auto">
                <select v-model="editPlayer.position" class="form-select">
                  <option value="PG">Разыгрывающий</option>
                  <option value="SG">Атакующий защитник</option>
                  <option value="SF">Лёгкий форвард</option>
                  <option value="PF">Тяжёлый форвард</option>
                  <option value="C">Центровой</option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label">Команда</label>
                <input v-model="editPlayer.team" class="form-control">
              </div>
              <div class="mb-3">
                <label class="form-label">Номер</label>
                <input v-model="editPlayer.number" class="form-control">
              </div>
              <div class="mb-3">
                <input class="form-control" type="file" ref ="playersPicturesRef" @change="PlayersPhotoChange">
              </div>
              <div class="mb-3">
                <img :src="playersAddImageUrl" alt="" style="max-height: 100px;">
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Отмена</button>
              <button type="button" class="btn btn-primary" data-bs-dismiss="modal" @click="updatePlayer">Сохранить</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>