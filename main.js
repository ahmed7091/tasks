// localStorage-like object to allow JSON formats
const storage = {
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  get(key) {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : {};
  },
  remove(key) {
    localStorage.removeItem(key);
  }
};

// DOM references
const inputTask = document.querySelector('input');
const taskList = document.querySelector('ul');
const btn = document.querySelector('.clear-all');
const dialog = document.querySelector('dialog');


const tasks = storage.get('tasks');

// Opening dialog & removing all tasks
btn.onclick = () => {
  dialog.showModal();
  dialog.querySelector('button').onclick = () => {
    storage.set('tasks', {});
    Array.from(taskList.querySelectorAll('li')).forEach((li) => li.remove());
    dialog.close();
  }
  dialog.querySelectorAll('button')[1].onclick = () => dialog.close();
}


// Marking tasks depending on state + removing them on hold press (600 milliseconds)
let holdPress;
taskList.addEventListener('pointerdown', e => {
  if (!e.target.matches('li')) return;
  
  holdPress = setTimeout(() => {
    delete tasks[e.target.textContent];
    storage.set('tasks', tasks);
    taskList.removeChild(e.target)
  }, 500)
  const taskName = e.target.textContent;
  
  tasks[taskName].finished = !tasks[taskName].finished;
  
  storage.set('tasks', tasks);
  
  // instant UI update
  e.target.style.textDecoration =
    tasks[taskName].finished ? 'line-through' : 'none';
});
// Stoping holdPress timeout when not held pressed
taskList.onpointercancel =
  taskList.onpointerleave =
    taskList.onpointerup = () => clearTimeout(holdPress)


// Reloading already existing tasks from localStorage
if (Object.keys(tasks).length >= 1) {
  for (let task of Object.keys(tasks)) {
    const li = document.createElement('li');
    li.textContent = task;
    taskList.appendChild(li);
  }
}

// Marking tasks depending on state
Array.from(taskList.querySelectorAll('li')).forEach(el => {
  el.style.textDecoration =
    tasks[el.textContent].finished ?
    'line-through' :
    'none';
});


// Adding tasks
inputTask.onkeydown = e => {
  if (e.key === 'Enter' && inputTask.value) {
    // Prevent duplicates
    if (Object.keys(tasks).includes(inputTask.value)){
      alert(`'${inputTask.value}' task already exists.`);
      inputTask.value = '';
      return;
    }
    const task = document.createElement('li');
    task.textContent = inputTask.value;
    
    tasks[inputTask.value] = { finished: false };
    
    storage.set('tasks', tasks);
    
    task.style.textDecoration = 'none';
    taskList.appendChild(task);
    
    inputTask.value = '';
  }
}
