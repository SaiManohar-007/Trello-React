import React, { useEffect, useState } from 'react';
import { updateListName, archiveList, getCardsOfAList, createACardInAList } from '../../../../../api/trello';
import CloseIcon from '@mui/icons-material/Close';
import { Button } from '@mui/material';
import { InputBase } from '@mui/material';
import CardsBox from '../CardsBox/CardsBox';

const ListColumn = ({ list, onListUpdated, onListArchived }) => {

  const [cards, setCards] = useState([]);
  const [cardName, setCardName] = useState('');
  const [addCardClicked, setAddCardClicked] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editingName, setEditingName] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function fetchCards() {
      const res = await getCardsOfAList(list.id);
      if (cancelled) {return;}
      setCards(res.data);
    }

    fetchCards();

    return () => {
      cancelled = true;
    };
  }, [list.id]);

  async function createCardHandler() {
    if (!cardName.trim()) {return;}
    const res = await createACardInAList(list.id, cardName);
    setCards(prev => [...prev, res.data]);
    setCardName('');
    setAddCardClicked(false);
  }

  async function saveUpdatedList() {
    const res = await updateListName(list.id, editingName);
    onListUpdated(res.data);
    setEditing(false);
    setEditingName('');
  }

  async function handleArchiveList() {
    await archiveList(list.id, true);
    onListArchived(list.id);
  }

  return (
    <>
      {editing ?
        <div className="listBox flex flex-col gap-1 bg-black shrink-0 px-3 py-2 rounded-xl w-68">
          <input className="border-blue-500" type="text" value={editingName} onChange={(e) => setEditingName(e.target.value)} onKeyDown={(e) => {
            if (e.key === 'Enter') {
              saveUpdatedList();
            }
          }} />
          <button
            className="border ml-2"
            onClick={() => saveUpdatedList()}
          >
            Save
          </button>
          <CardsBox list={list} cards={cards} />

        </div> :
        <div className="listBox flex flex-col gap-1 items-start shrink-0 w-68 bg-[#1d2125] px-3 py-2 rounded-xl">
          <div className="flex justify-between items-center w-full">
            <p className="cursor-pointer font-bold text-gray-300 px-1" key={list.id} onClick={() => {
              setEditing(true);
              setEditingName(list.name);
            }}  >{list.name}</p> <Button sx={{
              textTransform: 'none',
              color: 'white',
            }} onClick={() => {
              handleArchiveList();
            }}>Delete</Button>
          </div>
          <CardsBox list={list} cards={cards} />

          {addCardClicked ?
            <div className="inputAndAddCardButtonBox flex flex-col gap-2">
              <InputBase sx={{
                color: 'white',
                padding: '10px',
                borderRadius: '10px',
                border: '1px solid blue',
                '& input::placeholder': {
                  color: 'gray',
                  opacity: 1,
                },

              }} type="text" placeholder="Enter a title or paste a link" onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  createCardHandler();
                }
              }} onChange={(e) => {
                setCardName(e.target.value);
              }} />
              <div className="buttons"><Button sx={{
                textTransform: 'none',
                color: 'white', bgcolor: 'blue',
              }} onClick={() => {
                createCardHandler();
              }}>Add Card</Button> <button onClick={() => {
                setAddCardClicked(false);
              }}><CloseIcon /></button></div>
            </div>
            :
            <Button sx={{
              textTransform: 'none',
              color: 'white',
              display: 'flex',

            }} className="text-gray-300  px-2" onClick={() => {
              setAddCardClicked(true);
            }}><span className="text-2xl">+</span> <p className="ml-2">Add a card</p></Button>}
        </div>}
    </>
  );
};

export default ListColumn;
