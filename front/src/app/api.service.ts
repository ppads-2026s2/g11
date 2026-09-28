import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EventItem { id:number; title:string; category:string; date:string; start:string; end:string; place:string; capacity:number; enrolled:number; status:string; description:string; hours:number; }
export interface Registration { id:number; eventId:number; status:string; position?:number; checkedIn:boolean; certificate?:boolean; }

@Injectable({providedIn:'root'})
export class ApiService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8080/api';
  events(): Observable<EventItem[]> { return this.http.get<EventItem[]>(`${this.base}/events`); }
  event(id:number): Observable<EventItem> { return this.http.get<EventItem>(`${this.base}/events/${id}`); }
  createEvent(data:Partial<EventItem>) { return this.http.post<EventItem>(`${this.base}/events`, data); }
  registrations(): Observable<Registration[]> { return this.http.get<Registration[]>(`${this.base}/registrations/me`); }
  register(eventId:number) { return this.http.post(`${this.base}/events/${eventId}/registrations`, {}); }
  cancelRegistration(id:number) { return this.http.delete(`${this.base}/registrations/${id}`); }
  checkin(code:string) { return this.http.post(`${this.base}/checkins`, {code}); }
  certificates() { return this.http.get(`${this.base}/certificates/me`); }
}
