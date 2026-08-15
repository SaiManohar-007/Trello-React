import React, { useState } from 'react';
import { Button } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { createAList } from '../../../../../api/trello';

const AddNewListBox = ({ boardId, onListCreated }) => {

  const [addAnotherListClicked, setAddAnotherListClicked] = useState(false);
  const [listName, setListName] = useState('');

  async function createListHandler() {
    if (!listName.trim()) {return;}

    const res = await createAList(boardId, listName);

    setListName('');
    setAddAnotherListClicked(false);
    onListCreated(res.data);
  }

  return (
    <>

      {addAnotherListClicked ? <div className="AddNewListBox p-3 border  shrink-0 w-68 rounded-lg  bg-[#1d2125]">
        <div className="flex flex-col gap-1  ">
          <input type="text" value={listName}
            className="p-1"
            onChange={(e) => setListName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                createListHandler();
              }
            }} placeholder="Enter list name..." />
          <div><Button sx={{ textTransform: 'none', color: 'white', bgcolor: 'blue' }} className="border p-2 cursor-pointer" onClick={() => {
            createListHandler();
          }}>Add List</Button > <button className="cursor-pointer" onClick={() => {
            setAddAnotherListClicked(false);
          }}><CloseIcon /></button></div>
        </div>
      </div> : <div className="AddNewListBox p-3 border  shrink-0 w-68 rounded-lg bg-white/20">
        <Button sx={{
          textTransform: 'none',
          color: 'white',
          fontBold: 'bold',
        }} className="cursor-pointer  " onClick={() => {
          setAddAnotherListClicked(true);
        }}>+ Add List</Button>
      </div>}

    </>
  );
};

export default AddNewListBox;
