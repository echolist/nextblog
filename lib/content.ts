export function cleanText(value: unknown, max=10000){return typeof value==='string' ? value.trim().slice(0,max) : '';}
export function slug(value: unknown){return cleanText(value,120).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
export function dates(status:string, scheduledAt:unknown){const date=scheduledAt ? new Date(String(scheduledAt)) : null;if(status==='SCHEDULED' && (!date || Number.isNaN(date.getTime()) || date<=new Date())) throw new Error('Scheduled date must be in the future');return {publishedAt:status==='PUBLISHED'?new Date():null,scheduledAt:status==='SCHEDULED'?date:null};}
export function ownFilter(user:{id:string;role:string}){return user.role==='AUTHOR'?{authorId:user.id}:{};}
