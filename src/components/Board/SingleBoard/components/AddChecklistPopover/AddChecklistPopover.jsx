import React, { useState } from 'react';
import Popover from '@mui/material/Popover';
import { Box } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { InputBase } from '@mui/material';
import { createChecklist } from '../../../../../api/trello';

const AddChecklistPopover = ({ open, anchorEl, handleClose, cardId, onChecklistCreated }) => {

  const [checklistName, setChecklistName] = useState('');

  async function createAChecklistHandler(e) {
    if (!cardId) {return;}
    if (!checklistName.trim()) {return;}
    const res = await createChecklist(cardId, checklistName);
    setChecklistName('');
    onChecklistCreated(res.data);
    handleClose(e);
  }

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={handleClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
      }}
      PaperProps={{
        sx: {
          bgcolor: '#1d2125',
          color: 'white',

        },
      }}
    >
      <Box className="header flex justify-between p-3">
        <Box className="emptyBox"></Box>
        <Box sx={{
          fontWeight: 'bold',
        }} >Add Checklist</Box>
        <Box onClick={(e) => {
          handleClose(e);
        }}><CloseIcon sx={{
            fontSize: 'medium',
            cursor: 'pointer',
          }} /></Box>
      </Box>

      <div className="p-4 flex flex-col gap-2 w-60">
        <Box>
          <p className="text-sm"> Title</p>
          <InputBase
            type="text"
            placeholder="Checklist title"
            className="border border-amber-50 text-amber-50 placeholder-amber-50 p-1 rounded-md"
            value={checklistName}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') {return;}
              createAChecklistHandler(e);
            }}
            onChange={(e) => {
              setChecklistName(e.target.value);
            }}
            sx={{
              color: 'white',

              '& input::placeholder': {
                color: 'gray',
                opacity: 1,
              },
            }}
          />
        </Box>

        <button onClick={(e) => {
          createAChecklistHandler(e);
        }} className="bg-blue-500 w-[40%] text-white p-2 rounded">
          Add
        </button>
      </div>
    </Popover>
  );
};

export default AddChecklistPopover;
