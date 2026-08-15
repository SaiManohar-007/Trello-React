import axios from 'axios';
import { ENV } from '../config';
const API_KEY = ENV.apiKey;
const TOKEN = ENV.token;
const url = ENV.url;


const trello = axios.create({
  baseURL: url,
  params: {
    key: API_KEY,
    token: TOKEN,
  },
});

export const getBoards = () => {
  return trello.get('/members/me/boards');
};

export const getAllListsOfABoard = (id) => {
  return trello.get(`/boards/${id}/lists`);
};

export const getOneBoard = (id) => {
  return trello.get(`/boards/${id}`);
};

export const deleteABoard = (id) => {
  return trello.delete(`/boards/${id}`, {
    params: {
      key: API_KEY,
      token: TOKEN,
    },
  });
};
export const createAList = (id, name) => {
  return trello.post(`boards/${id}/lists`, null, {
    params: {
      key: API_KEY,
      token: TOKEN,
      name: name,
    },
  });
};

export const createBoard = (name, background = 'blue') => {
  return trello.post('/boards', null, {
    params: {
      name: name,
      defaultLists: false,
      prefs_background: background,
    },
  });
};

export const updateListName = (id, name) => {
  return trello.put(`/lists/${id}`, null, {
    params: {
      name: name,
    },
  });
};

export const archiveList = (id, value = true) => {
  return trello.put(`/lists/${id}/closed`, null, {
    params: {
      value: value,
    },
  });
};

export const getCardsOfAList = (id) => {
  return trello.get(`/lists/${id}/cards`);
};
export const createACardInAList = (listId, cardName) => {
  return trello.post('/cards', null, {
    params: {
      idList: listId,
      name: cardName,
    },
  });
};
export const deleteACard = (id) => {
  return trello.delete(`/cards/${id}`);
};

export const getChecklistsOfACard = (id) => {
  return trello.get(`/cards/${id}/checklists`);
};
export const createCheckItemOnAChecklist = (checklistID, checkitemName) => {
  return trello.post(`checklists/${checklistID}/checkItems`, null, {
    params: {
      name: checkitemName,
      checked: false,
    },
  });
};

export const deleteCheckItemFromChecklist = (checklistID, checkitemID) => {
  return trello.delete(`/checklists/${checklistID}/checkItems/${checkitemID}`);
};

export const checkOrUncheckACheckitem = (cardId, checklistId, checkitemId, state) => {
  return trello.put(
    `cards/${cardId}/checklist/${checklistId}/checkItem/${checkitemId}`,null,{
      params:{
        state:state,
      },
    });
};

export const createChecklist = (cardId, checklistName)=>{
  return trello.post(`/cards/${cardId}/checklists`,null,{
    params:{
      name:checklistName,
    },
  });
};
export const deleteChecklist = (cardID,checklistId)=>{
  return trello.delete(`/cards/${cardID}/checklists/${checklistId}`);
};
export default trello;