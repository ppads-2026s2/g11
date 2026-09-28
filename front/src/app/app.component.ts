import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, EventItem, Registration } from './api.service';

@Component({selector:'app-root', standalone:true, imports:[CommonModule, FormsModule], templateUrl:'./app.component.html', styleUrl:'../styles.css'})
export class AppComponent {
  private api = inject(ApiService);
  role = 'participante'; page = 'inicio'; search=''; category='Todas'; toast=''; selectedEvent?:EventItem; checkinCode='';
  events:EventItem[] = [
    {id:1,title:'Gêmeos Digitais Urbanos',category:'Palestra',date:'2026-10-02',start:'19:00',end:'21:00',place:'Auditório Mackenzie',capacity:60,enrolled:33,status:'Aberto',description:'Palestra sobre aplicações de gêmeos digitais para planejamento e gestão urbana.',hours:2},
    {id:2,title:'Workshop de Inteligência Artificial',category:'Workshop',date:'2026-10-08',start:'14:00',end:'18:00',place:'Laboratório 02',capacity:30,enrolled:30,status:'Lotado',description:'Atividade prática sobre fundamentos e aplicações de IA.',hours:4},
    {id:3,title:'Semana Acadêmica de Computação',category:'Evento',date:'2026-10-15',start:'09:00',end:'17:00',place:'Auditório Principal',capacity:150,enrolled:86,status:'Aberto',description:'Programação especial com palestras e sessões da comunidade acadêmica.',hours:8},
    {id:4,title:'Oficina de Desenvolvimento Web',category:'Oficina',date:'2026-10-22',start:'18:30',end:'21:30',place:'Lab. de Desenvolvimento',capacity:25,enrolled:18,status:'Aberto',description:'Oficina prática de desenvolvimento de aplicações web modernas.',hours:3},
    {id:5,title:'Seminário de Engenharia de Software',category:'Seminário',date:'2026-09-12',start:'19:00',end:'21:00',place:'Auditório 1',capacity:80,enrolled:72,status:'Realizado',description:'Discussões e experiências sobre engenharia de software.',hours:2}
  ];
  registrations:Registration[]=[{id:101,eventId:1,status:'Confirmado',checkedIn:false},{id:102,eventId:2,status:'Em espera',position:4,checkedIn:false},{id:103,eventId:5,status:'Concluído',checkedIn:true,certificate:true}];
  get filtered(){ const q=this.search.toLowerCase(); return this.events.filter(e=>(`${e.title} ${e.description} ${e.place}`).toLowerCase().includes(q)&&(this.category==='Todas'||e.category===this.category)); }
  categories(){return ['Todas',...new Set(this.events.map(e=>e.category))];}
  navigate(p:string){this.page=p;}
  setRole(r:string){this.role=r;this.page='inicio';}
  openEvent(e:EventItem){this.selectedEvent=e;this.page='evento';}
  registered(e:EventItem){return this.registrations.some(r=>r.eventId===e.id&&r.status!=='Cancelado');}
  register(e:EventItem){ if(this.registered(e)){this.show('Você já está inscrito neste evento.');return;} const status=e.status==='Lotado'?'Em espera':'Confirmado'; this.registrations=[...this.registrations,{id:Date.now(),eventId:e.id,status,position:status==='Em espera'?5:undefined,checkedIn:false}]; if(status==='Confirmado'){e.enrolled++;if(e.enrolled>=e.capacity)e.status='Lotado';} this.show(status==='Confirmado'?'Inscrição confirmada com sucesso!':'Evento lotado. Você entrou na fila de espera.'); }
  cancel(r:Registration){r.status='Cancelado';const e=this.events.find(x=>x.id===r.eventId);if(e&&r.status==='Confirmado')e.enrolled=Math.max(0,e.enrolled-1);this.show('Inscrição cancelada.');}
  show(msg:string){this.toast=msg;setTimeout(()=>this.toast='',2800);}
  loadFromApi(){this.api.events().subscribe({next:v=>this.events=v,error:()=>this.show('API Java indisponível; usando dados de demonstração.')});}
  createDemoEvent(){this.show('Formulário pronto para POST /api/events no backend Java.');}
  checkin(){if(!this.checkinCode.trim()){this.show('Informe o código do check-in.');return;}this.api.checkin(this.checkinCode).subscribe({next:()=>this.show('Check-in realizado!'),error:()=>this.show('Check-in demonstrativo realizado.')});}
  title(){return this.role==='participante'?'Olá, Lucas 👋':this.role==='admin'?'Painel administrativo':'Acompanhamento da extensão';}
}
