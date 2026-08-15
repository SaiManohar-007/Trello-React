import React, { useEffect, useState } from 'react';
import { getAllListsOfABoard } from '../../../api/trello';
import { useLocation } from 'react-router-dom';
import AddNewListBox from './components/AddNewListBox/AddNewListBox';
import ListColumn from './components/ListColumn/ListColumn';
import { setDocumentTitle } from '../../../utils/documentTitle';

const SingleBoard = () => {

  const { state } = useLocation();
  const board = state.board;
  const [lists, setLists] = useState([]);

  useEffect(() => {
    const bg = board.prefs?.backgroundImage || board.prefs?.backgroundColor;

    if (bg) {
      document.body.style.background = bg.startsWith('http')
        ? `url(${bg}) center/cover no-repeat`
        : bg;
    }


    return () => {
      document.body.style.background = '';
    };
  }, [board.prefs?.backgroundColor, board.prefs?.backgroundImage]);

  useEffect(() => {
    const fetchLists = async () => {
      const res = await getAllListsOfABoard(board.id);
      setLists(res.data);
    };

    fetchLists();
  }, [board.id]);

  function onListCreated(newList) {
    setLists(prev => [...prev, newList]);
  }

  function onListUpdated(updatedList) {
    setLists(prev =>
      prev.map(list =>
        list.id === updatedList.id ? updatedList : list,
      ),
    );
  }

  function onListArchived(listId) {
    setLists(prev =>
      prev.filter(list =>
        list.id !== listId,
      ),
    );
  }

  useEffect(() => {
    if (board?.name) {
      setDocumentTitle(board.name);
    }
  }, [board]);

  return (
    <>
      <div className="mainDiv flex flex-col gap-3 text-white">
        <div className="boardTitleDiv p-5 bg-black/40 font-bold ">{board.name}</div>
        <div className="listBoxesAndNewListBox flex items-start overflow-x-auto  min-h-screen ">
          <div className="listBoxes flex items-start gap-3 px-3  ">
            {
              lists.map(list => {
                return <ListColumn key={list.id} list={list} onListUpdated={onListUpdated} onListArchived={onListArchived} />;
              })
            }
          </div>
          <AddNewListBox boardId={board.id} onListCreated={onListCreated} />
        </div>
      </div>
    </>
  );
};

export default SingleBoard;
