<template>
    <q-page class="q-pa-md"> <q-card>
        <q-card-section>
          <div class="text-h6">Cadastro de Agendamento</div>
        </q-card-section>
  
        <q-card-section class="q-gutter-y-md">
          
          <q-input v-model="nomeCliente"
           label="Nome da Cliente" 
           outlined 
           ounded 
           tandout 
           azy-rules
           :rules="[ val => val && val.length > 0 || 'Por favor, digite o nome']"/>

          <q-input v-model="whats"
           label="Whatsapp"
           outlined
           rounded
           standout mask="(##) # ####-####"
           unmasked-value
           lazy-rules
           :rules="[ 
           val => (val && val.length === 11) || 'Digite o DDD + número (11 dígitos)' ]"/>
  
          <div class="row q-col-gutter-md q-mt-md">
            
            <div class="col-12 col-sm-4">
              <q-input 
                outlined 
                rounded 
                v-model="dataAgendamento" 
                label="Data" 
                mask="##/##/####" 
                fill-mask
                :rules="[ val => (val && val.length === 10) || 'Digite a data completa']"
              >
                <template v-slot:append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                      <q-date v-model="dataAgendamento" mask="DD/MM/YYYY">
                        <div class="row items-center justify-end">
                          <q-btn v-close-popup label="OK" color="primary" flat />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </div>
  
            <div class="col-12 col-sm-4">
              <q-input 
                outlined rounded 
                v-model="horaAgendamento" 
                label="Horário" 
                mask="##:##" 
                fill-mask
                :rules="[ val => (val && val.length === 5) || 'Horário Inválido!']"
              >
                <template v-slot:append>
                  <q-icon name="access_time" class="cursor-pointer">
                    <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                      <q-time v-model="horaAgendamento" mask="HH:mm" format24h>
                        <div class="row items-center justify-end">
                          <q-btn v-close-popup label="OK" color="primary" flat />
                        </div>
                      </q-time>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </div>
        </div>
    </q-card-section>
    <q-card-section>
        <div class="row justify-start">
            <div class="row q-gutter-sm" style="width: 400px; max-width: 100%;">
        <q-btn 
        color="positive" 
        label="Agendamento Concluído"
        @click="finalizarAgendamento"
      />
      <q-btn 
        color="red"
        label="Voltar"
        @click="voltar"
      />
    </div>
    </div>
    </q-card-section>
      </q-card>
    </q-page>
  </template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useRoute } from 'vue-router'
import { api } from 'boot/axios' // 1. Importa a conexão com o backend
import { useQuasar } from 'quasar'

const router = useRouter()
const route = useRoute()
const $q = useQuasar() // Para mostrar notificações de sucesso/erro
const somaTotal = ref() // Valor de exemplo
const servicosSelecionados = ref([]) 

if (route.query.servicos) {
  servicosSelecionados.value = route.query.servicos.split(',')
}

if (route.query.total) {
  somaTotal.value = Number(route.query.total)
}

const nomeCliente = ref('')
const whats = ref('')
const dataAgendamento = ref('')
const horaAgendamento = ref('')

// Supondo que esses valores venham da seleção da Tela 1 (via Store ou Ref)


const finalizarAgendamento = async () => {
  console.log('Botão clicado! Tentando salvar...');
  // 2. Criamos o objeto que o Node.js vai receber (o req.body)
  const dados = {
    cliente: nomeCliente.value,
    whatsapp: whats.value,
    data: dataAgendamento.value,
    hora: horaAgendamento.value,
    servicos: servicosSelecionados.value,
    valorTotal: somaTotal.value
  }

  try {
    $q.loading.show({ message: 'Salvando no banco...' })

    // 3. Faz a chamada POST para o seu servidor Node
    await api.post('/agendamentos', dados)

    $q.notify({
      type: 'positive',
      message: 'Agendamento salvo com sucesso!',
      position: 'top'
    })

    // 4. Navega para a Tela 3 (Dashboard) após salvar
    router.push('/dashboard')

  } catch (error) {
    console.error(error)
    $q.notify({
      type: 'negative',
      message: 'Erro ao salvar. O servidor está ligado?',
      position: 'top'
    })
  } finally {
    $q.loading.hide()
  }
}

const voltar = () => {
  router.push('/') // Geralmente a index é apenas '/'
}
</script>