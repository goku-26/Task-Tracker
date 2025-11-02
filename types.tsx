export interface Task {
  title: string;
  date: string;        
  time: string;  
description?: string;      
  duration: number;    
  status: string;        
  createdBy: string;   
}

export interface TaskWithId extends Task {
  id: string;          
}
