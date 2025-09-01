import React, { useState, useEffect } from 'react';
import {
  Button,
  TextField,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Card,
  Typography,
  Stack,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  useMediaQuery,
  useTheme,
  Container,
  Paper,
  Divider,
} from '@mui/material';
import { Delete as DeleteIcon, Edit as EditIcon, Quiz as QuizIcon, SwapHoriz as SwapIcon } from '@mui/icons-material';

// 単語オブジェクトの型を定義
interface Word {
  id: number;
  text: string;
  translation: string;
}

const App: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [words, setWords] = useState<Word[]>([]);
  const [newWord, setNewWord] = useState<string>('');
  const [newTranslation, setNewTranslation] = useState<string>('');
  const [editId, setEditId] = useState<number | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [wordToDeleteId, setWordToDeleteId] = useState<number | null>(null);
  const [isQuizMode, setIsQuizMode] = useState<boolean>(false);
  const [currentQuizWord, setCurrentQuizWord] = useState<Word | null>(null);
  const [quizAnswer, setQuizAnswer] = useState<string>('');
  const [isReverseQuiz, setIsReverseQuiz] = useState<boolean>(false);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [hasFinishedQuiz, setHasFinishedQuiz] = useState<boolean>(false);
  const [answeredWordIds, setAnsweredWordIds] = useState<Set<number>>(new Set());

  // スナックバー（通知）の状態管理
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' | 'info' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'warning' | 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  useEffect(() => {
    try {
      const storedWords = localStorage.getItem('flashcardWords');
      if (storedWords) {
        setWords(JSON.parse(storedWords));
      }
    } catch (error) {
      console.error('Failed to load words from local storage', error);
      showSnackbar('単語の読み込みに失敗しました。', 'error');
    }
  }, []);

  useEffect(() => {
    try {
      if (words.length === 0) return;
      localStorage.setItem('flashcardWords', JSON.stringify(words));
    } catch (error) {
      console.error('Failed to save words to local storage', error);
      showSnackbar('単語の保存に失敗しました。', 'error');
    }
  }, [words]);

  const addWord = () => {
    if (!newWord.trim() || !newTranslation.trim()) {
      showSnackbar('単語と意味を入力してください。', 'error');
      return;
    }
    const newEntry: Word = { id: Date.now(), text: newWord.trim(), translation: newTranslation.trim() };
    setWords([...words, newEntry]);
    setNewWord('');
    setNewTranslation('');
    showSnackbar('単語を追加しました。', 'success');
  };

  const showEditModal = (id: number, text: string, translation: string) => {
    setEditId(id);
    setNewWord(text);
    setNewTranslation(translation);
    setIsEditModalOpen(true);
  };

  const handleEdit = () => {
    if (!newWord.trim() || !newTranslation.trim()) {
      showSnackbar('単語と意味を入力してください。', 'error');
      return;
    }
    setWords(words.map(word =>
      word.id === editId ? { ...word, text: newWord.trim(), translation: newTranslation.trim() } : word
    ));
    setIsEditModalOpen(false);
    setEditId(null);
    setNewWord('');
    setNewTranslation('');
    showSnackbar('単語を編集しました。', 'success');
  };

  const handleEditCancel = () => {
    setIsEditModalOpen(false);
    setEditId(null);
    setNewWord('');
    setNewTranslation('');
  };

  const showDeleteConfirm = (id: number) => {
    setWordToDeleteId(id);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = () => {
    setWords(words.filter(word => word.id !== wordToDeleteId));
    setIsDeleteModalOpen(false);
    setWordToDeleteId(null);
    showSnackbar('単語を削除しました。', 'success');
  };

  const handleDeleteCancel = () => {
    setIsDeleteModalOpen(false);
    setWordToDeleteId(null);
  };

  const startQuiz = () => {
    if (words.length === 0) {
      showSnackbar('単語がありません。追加してください。', 'warning');
      return;
    }
    setIsQuizMode(true);
    setCorrectCount(0);
    setTotalCount(0);
    setHasFinishedQuiz(false);
    setAnsweredWordIds(new Set());
    setCurrentQuizWord(words[0]);
  };

  const endQuiz = () => {
    setIsQuizMode(false);
    setCurrentQuizWord(null);
    setQuizAnswer('');
    setHasFinishedQuiz(false);
  };

  const checkAnswer = () => {
    if (!currentQuizWord) return;

    const correctAnswer = isReverseQuiz ? currentQuizWord.text : currentQuizWord.translation;
    const isCorrect = quizAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();

    setTotalCount(prev => prev + 1);
    if (isCorrect) setCorrectCount(prev => prev + 1);

    setAnsweredWordIds(prev => new Set(prev.add(currentQuizWord.id)));
    setQuizAnswer('');

    const unansweredWords = words.filter(word => !answeredWordIds.has(word.id) && word.id !== currentQuizWord.id);
    if (unansweredWords.length === 0) {
      setHasFinishedQuiz(true);
    } else {
      const nextWord = unansweredWords[Math.floor(Math.random() * unansweredWords.length)];
      setCurrentQuizWord(nextWord);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: isMobile ? 2 : 4, borderRadius: '12px' }}>
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant={isMobile ? 'h4' : 'h3'} component="h1" gutterBottom>
            単語帳アプリ
          </Typography>
        </Box>
        <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
          {!isQuizMode ? (
            <Button variant="contained" startIcon={<QuizIcon />} onClick={startQuiz}>
              クイズ開始
            </Button>
          ) : (
            <Stack direction={isMobile ? "column" : "row"} spacing={2}>
              <Button variant="outlined" startIcon={<SwapIcon />} onClick={() => setIsReverseQuiz(!isReverseQuiz)}>
                形式変更
              </Button>
              <Button variant="outlined" onClick={endQuiz}>
                クイズ終了
              </Button>
            </Stack>
          )}
        </Stack>

        {!isQuizMode ? (
          <>
            <Stack direction={isMobile ? "column" : "row"} spacing={2} sx={{ mb: 3 }}>
              <TextField
                fullWidth
                label="新しい単語"
                variant="outlined"
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
              />
              <TextField
                fullWidth
                label="意味"
                variant="outlined"
                value={newTranslation}
                onChange={(e) => setNewTranslation(e.target.value)}
              />
              <Button variant="contained" onClick={addWord} sx={{ minWidth: isMobile ? 'auto' : '100px' }}>
                追加
              </Button>
            </Stack>
            <Divider sx={{ my: 3 }} />
            <Typography variant="h6" component="div" sx={{ mb: 2 }}>
              単語リスト
            </Typography>
            <List sx={{ bgcolor: 'background.paper', border: '1px solid #e0e0e0', borderRadius: '4px' }}>
              {words.map((item) => (
                <ListItem
                  key={item.id}
                  secondaryAction={
                    <Stack direction="row" spacing={1}>
                      <IconButton edge="end" aria-label="edit" onClick={() => showEditModal(item.id, item.text, item.translation)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton edge="end" aria-label="delete" onClick={() => showDeleteConfirm(item.id)}>
                        <DeleteIcon />
                      </IconButton>
                    </Stack>
                  }
                >
                  <ListItemText primary={item.text} secondary={item.translation} />
                </ListItem>
              ))}
            </List>
          </>
        ) : (
          hasFinishedQuiz ? (
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h5" component="h2" gutterBottom>
                クイズ結果
              </Typography>
              <Typography variant="body1">
                正解数: {correctCount} / {totalCount}
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                正答率: {totalCount > 0 ? ((correctCount / totalCount) * 100).toFixed(2) : 0}%
              </Typography>
              <Button variant="contained" onClick={startQuiz}>
                もう一度挑戦
              </Button>
            </Box>
          ) : (
            currentQuizWord && (
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h5" component="h2" gutterBottom>
                  {isReverseQuiz ? currentQuizWord.translation : currentQuizWord.text}
                </Typography>
                <TextField
                  fullWidth
                  label="答えを入力してください"
                  variant="outlined"
                  value={quizAnswer}
                  onChange={(e) => setQuizAnswer(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') checkAnswer();
                  }}
                  sx={{ mb: 2 }}
                />
                <Button variant="contained" onClick={checkAnswer}>
                  回答
                </Button>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  正解数: {correctCount} / {words.length}
                </Typography>
              </Box>
            )
          )
        )}
      </Paper>

      {/* 編集用モーダル */}
      <Dialog open={isEditModalOpen} onClose={handleEditCancel}>
        <DialogTitle>単語の編集</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 2 }}>
            <TextField label="単語" variant="outlined" value={newWord} onChange={(e) => setNewWord(e.target.value)} />
            <TextField label="意味" variant="outlined" value={newTranslation} onChange={(e) => setNewTranslation(e.target.value)} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditCancel}>キャンセル</Button>
          <Button onClick={handleEdit} variant="contained">
            編集
          </Button>
        </DialogActions>
      </Dialog>

      {/* 削除用モーダル */}
      <Dialog open={isDeleteModalOpen} onClose={handleDeleteCancel}>
        <DialogTitle>単語の削除</DialogTitle>
        <DialogContent>
          <Typography>本当にこの単語を削除しますか？</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>キャンセル</Button>
          <Button onClick={handleDelete} variant="contained" color="error">
            削除
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* 通知 */}
      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleSnackbarClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default App;