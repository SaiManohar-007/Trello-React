import React, { useCallback, useEffect, useState } from 'react';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import { getChecklistsOfACard } from '../../../../../api/trello';
import CardDialog from '../CardDialog/CardDialog';

const CardsBox = ({ list, cards }) => {

  const [openCardDialog, setOpenCardDialog] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);
  const [cardChecklists, setCardChecklists] = useState({});

  useEffect(() => {
    let cancelled = false;

    async function fetchAllProgress() {
      const next = {};
      await Promise.all((cards || []).map(async (card) => {
        const res = await getChecklistsOfACard(card.id);
        const checklists = res.data;
        const total = checklists.reduce((sum, cl) => sum + cl.checkItems.length, 0);
        const completed = checklists.reduce((sum, cl) => sum + cl.checkItems.filter(i => i.state === 'complete').length, 0);
        next[card.id] = { total, completed };
      }));
      if (cancelled) {return;}
      setCardChecklists(next);
    }

    fetchAllProgress();

    return () => {
      cancelled = true;
    };
  }, [cards]);

  const onProgressUpdate = useCallback((cardId, progress) => {
    setCardChecklists(prev => ({
      ...prev,
      [cardId]: progress,
    }));
  }, []);

  return (
    <>
      <div className="ListOfCards flex flex-col gap-2  w-full">
        {(cards || []).map(card => (
          <div className="flex   rounded-lg w-full bg-white/10" key={card.id}>
            <div className="cardBox cursor-pointer w-full p-2" onClick={() => {
              setSelectedCard({ card, listName: list.name });
              setOpenCardDialog(true);
            }}>
              {card.name}

              {cardChecklists[card.id]?.total > 0 && (
                <div className={`flex items-center gap-1 text-xs mt-1 w-fit px-2 py-0.5 rounded ${cardChecklists[card.id].completed === cardChecklists[card.id].total
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-600 text-white'
                }`}>
                  <CheckBoxOutlineBlankIcon sx={{ fontSize: 12 }} />
                  {cardChecklists[card.id].completed}/{cardChecklists[card.id].total}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <CardDialog openCardDialog={openCardDialog} setOpenCardDialog={setOpenCardDialog} selectedCard={selectedCard} onProgressUpdate={onProgressUpdate} />
    </>
  );
};

export default CardsBox;
