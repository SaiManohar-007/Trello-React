import React, { useEffect, useState } from 'react';
import { getBoards, createBoard } from '../api/trello';
import { Link } from 'react-router-dom';
import Popover from '@mui/material/Popover';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { Divider } from '@mui/material';
import images from '../config/images';
import colors from '../config/colors';
import { setDocumentTitle } from '../utils/documentTitle';



const Boards = () => {

  const [boardName, setBoardName] = useState('');
  const [boards, setBoards] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [bg, setBg] = useState({ type: 'color', value: 'blue', preview: '#0079BF' });

  const open = Boolean(anchorEl);

  const handleOpen = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    const fetchBoards = async () => {
      const res = await getBoards();
      setBoards(res.data);
    };

    fetchBoards();
  }, [refresh]);

  async function handleCreateBoard() {
    if (!boardName.trim()) {return;}
    const bgValue = bg.type === 'color' ? bg.value : 'blue';
    await createBoard(boardName, bgValue);
    setBoardName('');
    setBg({ type: 'color', value: 'blue', preview: '#0079BF' });
    handleClose();
    setRefresh(prev => !prev);
  }
  useEffect(() => {
    setDocumentTitle('Boards');
  }, []);

  return (
    <>
      <div className="p-10 bg-gray-800 min-h-screen text-white">
        <h1 className="text-2xl font-semibold mb-6">Your Boards</h1>

        <div className="flex flex-wrap gap-4 justify-start">
          {boards.map((board) => (
            <Link
              key={board.id}
              to={`/boards/${board.id}`}
              state={{ board: board }}
            >
              <div
                className="w-56.25 h-27 rounded-lg cursor-pointer hover:opacity-90 relative overflow-hidden"
                style={{ background: board.prefs?.backgroundColor || '#0079BF' }}
              >
                <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-3 py-1">
                  <span className="text-white font-medium text-sm">{board.name}</span>
                </div>
              </div>
            </Link>
          ))}


          <div
            onClick={handleOpen}
            className="w-56.25 h-27 bg-gray-600 text-white rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-500"
          >
            Create new board
          </div>

        </div>
      </div>


      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'center', horizontal: 'right' }}
        transformOrigin={{ vertical: 'center', horizontal: 'left' }}
        slotProps={{
          paper: { sx: { width: '300px', borderRadius: '8px', marginLeft: '10px', bgcolor: '#1d2125', color: 'white' } },
        }}
      >

        <div className="relative flex items-center justify-center py-3 ">
          <p className="text-sm font-semibold">Create board</p>
          <IconButton
            onClick={handleClose}
            sx={{ position: 'absolute', right: 4, top: 4, color: 'white' }}
            size="small"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </div>

        <div className="p-3">


          <div className="flex justify-center mb-3">
            <div
              className="w-50.5 h-30 rounded-md shadow-md transition-all duration-300"
              style={
                bg.type === 'image'
                  ? { backgroundImage: `url(${bg.preview})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                  : { background: bg.preview }
              }
            />
          </div>

          <p className="text-xs font-bold mb-2">Background</p>

          <div className="flex justify-between gap-2 mb-2">
            {images.map((img) => (
              <div key={img.id} className="relative">
                <div
                  onClick={() => setBg({ type: 'image', value: img.id, preview: img.url })}
                  className={`w-14 h-10 rounded bg-cover bg-center cursor-pointer border-2 ${bg.value === img.id ? 'border-blue-500' : 'border-transparent'
                  }  cursor-not-allowed`}
                  style={{ backgroundImage: `url(${img.url})` }}
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">

                </div>
              </div>
            ))}
          </div>


          <div className="flex flex-wrap gap-2 mb-3">
            {colors.map((c) => (
              <div
                key={c.name}
                onClick={() => setBg({ type: 'color', value: c.name, preview: c.hex })}
                className={`w-10 h-8 rounded cursor-pointer border-2 ${bg.value === c.name ? 'border-blue-500' : 'border-transparent'
                }`}
                style={{ background: c.hex }}
              />
            ))}
          </div>


          <p className="text-xs font-bold mb-1">
            Board title <span className="text-red-500">*</span>
          </p>
          <TextField
            sx={{
              '& input': {
                color: 'white',
              },
              '& input::placeholder': {
                color: 'gray',
                opacity: 1,
              },
            }}
            fullWidth
            size="small"
            placeholder="Enter board name"
            value={boardName}
            onChange={(e) => setBoardName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.stopPropagation();
                handleCreateBoard();
              }
            }}
          />
          {!boardName && (
            <p className="text-xs text-gray-500 mt-1">👋 Board title is required</p>
          )}

          <Button
            variant="contained"
            fullWidth
            disabled={!boardName}
            onClick={handleCreateBoard}
            sx={{ mt: 2, color: 'white' }}
          >
            Create
          </Button>

        </div>
      </Popover>
    </>
  );
};

export default Boards;