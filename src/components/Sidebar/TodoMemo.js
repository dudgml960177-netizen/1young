import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useRecoilState } from "recoil";
import { todosState, memosState } from "@store/atoms";
import { v4 as uuidv4 } from "uuid";
import { formatDate } from "@utils/calendar";
import { MdCheckBox, MdCheckBoxOutlineBlank, MdDelete, MdStar, MdStarBorder } from "react-icons/md";
import styles from "./TodoMemo.module.scss";
const TodoMemo = ({ date }) => {
    const [todos, setTodos] = useRecoilState(todosState);
    const [memos, setMemos] = useRecoilState(memosState);
    const [newTodoContent, setNewTodoContent] = useState("");
    const [newTodoImportant, setNewTodoImportant] = useState(false);
    const [memoContent, setMemoContent] = useState("");
    // 선택된 날짜의 투두와 메모 가져오기 (중요한 항목 먼저 정렬)
    const dateTodos = todos
        .filter((todo) => formatDate(new Date(todo.date)) === formatDate(date))
        .sort((a, b) => {
        // 중요한 항목을 먼저
        if (a.important !== b.important) {
            return a.important ? -1 : 1;
        }
        // 같은 중요도면 생성 시간순
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
    const dateMemo = memos.find((memo) => formatDate(new Date(memo.date)) === formatDate(date));
    useEffect(() => {
        setMemoContent(dateMemo?.content || "");
    }, [dateMemo, date]);
    const handleAddTodo = () => {
        if (!newTodoContent.trim())
            return;
        const newTodo = {
            id: uuidv4(),
            date,
            content: newTodoContent,
            completed: false,
            important: newTodoImportant,
            createdAt: new Date(),
        };
        setTodos((prev) => [...prev, newTodo]);
        setNewTodoContent("");
        setNewTodoImportant(false); // 기본값으로 리셋
    };
    const handleToggleTodo = (id) => {
        setTodos((prev) => prev.map((todo) => todo.id === id ? { ...todo, completed: !todo.completed } : todo));
    };
    const handleToggleImportant = (id) => {
        setTodos((prev) => prev.map((todo) => todo.id === id ? { ...todo, important: !todo.important } : todo));
    };
    const handleDeleteTodo = (id) => {
        setTodos((prev) => prev.filter((todo) => todo.id !== id));
    };
    const handleSaveMemo = () => {
        if (!memoContent.trim()) {
            // 내용이 비어있으면 메모 삭제
            if (dateMemo) {
                setMemos((prev) => prev.filter((memo) => memo.id !== dateMemo.id));
            }
            return;
        }
        const now = new Date();
        if (dateMemo) {
            // 기존 메모 업데이트
            setMemos((prev) => prev.map((memo) => memo.id === dateMemo.id
                ? { ...memo, content: memoContent, updatedAt: now }
                : memo));
        }
        else {
            // 새 메모 생성
            const newMemo = {
                id: uuidv4(),
                date,
                content: memoContent,
                createdAt: now,
                updatedAt: now,
            };
            setMemos((prev) => [...prev, newMemo]);
        }
    };
    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleAddTodo();
        }
    };
    return (_jsxs("div", { className: styles.todoMemoContainer, children: [_jsxs("div", { className: styles.todoSection, children: [_jsxs("div", { className: styles.todoInput, children: [_jsx("button", { className: `${styles.importantButton} ${newTodoImportant ? styles.active : ""}`, onClick: () => setNewTodoImportant(!newTodoImportant), type: "button", title: "\uC911\uC694 \uD45C\uC2DC", children: newTodoImportant ? _jsx(MdStar, {}) : _jsx(MdStarBorder, {}) }), _jsx("input", { type: "text", value: newTodoContent, onChange: (e) => setNewTodoContent(e.target.value), onKeyPress: handleKeyPress, placeholder: "\uD560 \uC77C\uC744 \uC785\uB825\uD558\uC138\uC694", className: styles.input }), _jsx("button", { className: styles.addButton, onClick: handleAddTodo, disabled: !newTodoContent.trim(), children: "\uCD94\uAC00" })] }), _jsx("div", { className: styles.todoList, children: dateTodos.length === 0 ? (_jsx("p", { className: styles.emptyMessage })) : (dateTodos.map((todo) => (_jsxs("div", { className: `${styles.todoItem} ${todo.completed ? styles.completed : ""} ${todo.important ? styles.important : ""}`, children: [_jsx("button", { className: styles.checkButton, onClick: () => handleToggleTodo(todo.id), children: todo.completed ? _jsx(MdCheckBox, {}) : _jsx(MdCheckBoxOutlineBlank, {}) }), _jsx("button", { className: `${styles.starButton} ${todo.important ? styles.active : ""}`, onClick: () => handleToggleImportant(todo.id), title: todo.important ? "중요 표시 해제" : "중요 표시", children: todo.important ? _jsx(MdStar, {}) : _jsx(MdStarBorder, {}) }), _jsx("span", { className: styles.todoContent, children: todo.content }), _jsx("button", { className: styles.deleteButton, onClick: () => handleDeleteTodo(todo.id), children: _jsx(MdDelete, {}) })] }, todo.id)))) })] }), _jsx("div", { className: styles.divider }), _jsx("div", { className: styles.memoSection, children: _jsx("textarea", { value: memoContent, onChange: (e) => setMemoContent(e.target.value), onBlur: handleSaveMemo, className: styles.memoTextarea, rows: 6 }) })] }));
};
export default TodoMemo;
