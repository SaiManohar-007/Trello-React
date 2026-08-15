import React, { useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import Dialog from '@mui/material/Dialog';
import { Box, Button } from '@mui/material';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import { Typography } from '@mui/material';
import { getChecklistsOfACard, createCheckItemOnAChecklist, deleteCheckItemFromChecklist, checkOrUncheckACheckitem, deleteChecklist } from '../../../../../api/trello';
import AddChecklistPopover from '../AddChecklistPopover/AddChecklistPopover';

const CardDialog = ({ openCardDialog, setOpenCardDialog, selectedCard, onProgressUpdate }) => {

  const [anchorEl, setAnchorEl] = useState(null);
  const [checklists, setChecklists] = useState([]);
  const [addItemChecklistClickedId, setAddItemChecklistClickedId] = useState(null);
  const [checkitemName, setcheckitemName] = useState('');

  function closeDialog() {
    setAnchorEl(null);
    setOpenCardDialog(false);
  }

  useEffect(() => {
    if (!openCardDialog) {return;}
    if (!selectedCard?.card?.id) {return;}

    async function fetchChecklists() {
      const res = await getChecklistsOfACard(selectedCard.card.id);
      setChecklists(res.data);
      const total = res.data.reduce((sum, cl) => sum + cl.checkItems.length, 0);
      const completed = res.data.reduce((sum, cl) => sum + cl.checkItems.filter(i => i.state === 'complete').length, 0);
      onProgressUpdate(selectedCard.card.id, { total, completed });
    }

    fetchChecklists();
  }, [onProgressUpdate, openCardDialog, selectedCard]);

  function handleClick(event) {
    setAnchorEl(event.currentTarget);
  }

  function handleClose() {
    setAnchorEl(null);
  }

  const open = Boolean(anchorEl);

  function updateProgress(updatedChecklists) {
    if (!selectedCard?.card?.id) {return;}
    const total = updatedChecklists.reduce((sum, cl) => sum + cl.checkItems.length, 0);
    const completed = updatedChecklists.reduce((sum, cl) =>
      sum + cl.checkItems.filter(i => i.state === 'complete').length, 0,
    );
    onProgressUpdate(selectedCard.card.id, { total, completed });
  }

  async function createACheckItem(checklistID, name) {
    if (!name.trim()) {return;}
    const res = await createCheckItemOnAChecklist(checklistID, name);
    setcheckitemName('');

    const updatedChecklists = checklists.map(checklist =>
      checklist.id === checklistID
        ? { ...checklist, checkItems: [...checklist.checkItems, res.data] }
        : checklist,
    );
    setChecklists(updatedChecklists);
    updateProgress(updatedChecklists);
  }

  async function deleteCheckitem(checklistId, checkitemID) {
    await deleteCheckItemFromChecklist(checklistId, checkitemID);

    const updatedChecklists = checklists.map(checklist =>
      checklist.id === checklistId
        ? { ...checklist, checkItems: checklist.checkItems.filter(item => item.id !== checkitemID) }
        : checklist,
    );
    setChecklists(updatedChecklists);
    updateProgress(updatedChecklists);
  }

  async function checkOrUncheck(checklistId, checkItemId, state) {
    if (!selectedCard?.card?.id) {return;}
    const res = await checkOrUncheckACheckitem(selectedCard.card.id, checklistId, checkItemId, state);

    const updatedChecklists = checklists.map(checklist =>
      checklist.id === checklistId
        ? {
          ...checklist,
          checkItems: checklist.checkItems.map(item =>
            item.id === checkItemId ? res.data : item,
          ),
        }
        : checklist,
    );
    setChecklists(updatedChecklists);
    updateProgress(updatedChecklists);
  }

  async function deleteAChecklist(checklistId) {
    if (!selectedCard?.card?.id) {return;}
    await deleteChecklist(selectedCard.card.id, checklistId);

    const updatedChecklists = checklists.filter(checklist => checklist.id !== checklistId);
    setChecklists(updatedChecklists);
    updateProgress(updatedChecklists);
  }

  function onChecklistCreated(newChecklist) {
    const updatedChecklists = [...checklists, newChecklist];
    setChecklists(updatedChecklists);
    updateProgress(updatedChecklists);
  }

  return (
    <Dialog
      open={openCardDialog}
      onClose={() => closeDialog()}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: '#1d2125',
          color: 'white',
          borderRadius: 2,
        },
      }}
    >

      <DialogTitle sx={{ pb: 0 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>

            <Typography sx={{ fontSize: 20, fontWeight: 700, color: 'white' }}>
              {selectedCard?.card.name}
            </Typography>
          </Box>
          <Box onClick={() => closeDialog()} sx={{ cursor: 'pointer', color: 'gray' }}>
            <CloseIcon />
          </Box>
        </Box>

        <Typography sx={{ fontSize: 16, color: 'gray', mb: 1.5, mt: 0.5 }}>
          <span style={{ textDecoration: 'none' }}>{selectedCard?.listName}</span>
        </Typography>
      </DialogTitle>

      <DialogContent>

        <Button
          onClick={(e) => handleClick(e)}
          sx={{
            textTransform: 'none',
            color: 'white',
            bgcolor: '#2c333a',
            borderRadius: 1,
            px: 2,
            mb: 3,

            '&:hover': { bgcolor: '#3a4149' },
          }}
          startIcon={<CheckBoxIcon sx={{ color: 'white' }} />}
        >
          Checklist
        </Button>


        {checklists.map((checklist) => (
          <Box key={checklist.id} sx={{ mb: 3 }}>


            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckBoxIcon sx={{ color: 'white' }} />
                <Typography sx={{ fontWeight: 600, color: 'white', cursor: 'pointer' }}>{checklist.name}</Typography>
              </Box>
              <Button
                onClick={() => deleteAChecklist(checklist.id)}
                sx={{
                  textTransform: 'none',
                  color: 'white',
                  bgcolor: '#2c333a',
                  borderRadius: 1,
                  fontSize: 12,
                  '&:hover': { bgcolor: '#3a4149' },
                }}
              >
                Delete
              </Button>
            </Box>


            {(() => {
              const total = checklist.checkItems.length;
              const completed = checklist.checkItems.filter(item => item.state === 'complete').length;
              const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
              return (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <Typography sx={{ fontSize: 11, color: 'gray', minWidth: 28 }}>{percentage}%</Typography>
                  <Box sx={{ flex: 1, bgcolor: '#2c333a', borderRadius: 4, height: 6 }}>
                    <Box
                      sx={{
                        height: 6,
                        borderRadius: 4,
                        bgcolor: percentage === 100 ? '#4caf50' : '#579dff',
                        width: `${percentage}%`,
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </Box>
                </Box>
              );
            })()}


            {checklist.checkItems.map(checkItem => (
              <Box
                key={checkItem.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  py: 0.5,
                  px: 1,
                  borderRadius: 1,
                  '&:hover': { bgcolor: '#2c333a' },

                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <input
                    type="checkbox"
                    checked={checkItem.state === 'complete'}
                    onChange={() => {
                      const state = checkItem.state === 'complete' ? 'incomplete' : 'complete';
                      checkOrUncheck(checklist.id, checkItem.id, state);
                    }}
                    style={{ accentColor: '#579dff', width: 16, height: 16, cursor: 'pointer' }}
                  />
                  <Typography
                    sx={{
                      fontSize: 14,
                      color: checkItem.state === 'complete' ? 'gray' : 'white',
                      textDecoration: checkItem.state === 'complete' ? 'line-through' : 'none',
                      transition: 'all 0.2s',
                    }}
                  >
                    {checkItem.name}
                  </Typography>
                </Box>
                <Button
                  className="delete-btn"
                  onClick={() => deleteCheckitem(checklist.id, checkItem.id)}
                  sx={{

                    textTransform: 'none',
                    color: 'white',
                    bgcolor: '#2c333a',
                    borderRadius: 1,
                    fontSize: 11,
                    minWidth: 0,
                    px: 1,

                  }}
                >
                  Delete
                </Button>
              </Box>
            ))}


            {addItemChecklistClickedId === checklist.id ? (
              <Box sx={{ mt: 1, ml: 3 }}>
                <input
                  type="text"
                  placeholder="Add an item"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 6,
                    border: '2px solid #579dff',
                    background: '#2c333a',
                    color: 'white',
                    outline: 'none',
                    fontSize: 14,
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter') {return;}
                    setAddItemChecklistClickedId(null);
                    createACheckItem(checklist.id, checkitemName);
                  }}
                  onChange={(e) => setcheckitemName(e.target.value)}
                />
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <Button
                    onClick={() => { setAddItemChecklistClickedId(null); createACheckItem(checklist.id, checkitemName); }}
                    variant="contained"
                    sx={{ textTransform: 'none', bgcolor: '#579dff', '&:hover': { bgcolor: '#4a8fd4' }, fontSize: 13 }}
                  >
                    Add
                  </Button>
                  <Button
                    onClick={() => setAddItemChecklistClickedId(null)}
                    sx={{ textTransform: 'none', color: 'gray', fontSize: 13 }}
                  >
                    Cancel
                  </Button>
                </Box>
              </Box>
            ) : (
              <Button
                onClick={() => setAddItemChecklistClickedId(checklist.id)}
                sx={{
                  textTransform: 'none',
                  color: 'white',
                  bgcolor: '#2c333a',
                  borderRadius: 1,
                  mt: 1,
                  ml: 3,
                  fontSize: 13,
                  '&:hover': { bgcolor: '#3a4149' },
                }}
              >
                Add an item
              </Button>
            )}
          </Box>
        ))}
      </DialogContent>
      <AddChecklistPopover open={open} anchorEl={anchorEl} handleClose={handleClose} cardId={selectedCard?.card.id} onChecklistCreated={onChecklistCreated} />
    </Dialog>
  );
};

export default CardDialog;
