import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useSetRecoilState } from "recoil";
import { diaryEntriesState } from "@store/atoms";
import { v4 as uuidv4 } from "uuid";
import styles from "./DiarySection.module.scss";
const DiarySection = ({ date, entry }) => {
    const setDiaryEntries = useSetRecoilState(diaryEntriesState);
    const [content, setContent] = useState(entry?.content || "");
    const [title, setTitle] = useState(entry?.title || "");
    const [mood, setMood] = useState(entry?.mood || "neutral");
    const [weather, setWeather] = useState(entry?.weather || "");
    const [isEditing, setIsEditing] = useState(!entry);
    useEffect(() => {
        setContent(entry?.content || "");
        setTitle(entry?.title || "");
        setMood(entry?.mood || "neutral");
        setWeather(entry?.weather || "");
        setIsEditing(!entry);
    }, [entry, date]);
    const moodEmojis = {
        happy: "😊",
        sad: "😢",
        neutral: "😐",
        excited: "🎉",
        tired: "😴",
    };
    const weatherOptions = ["맑음", "흐림", "비", "눈"];
    const handleSave = () => {
        if (!content.trim())
            return;
        const newEntry = {
            id: entry?.id || uuidv4(),
            date,
            title,
            content,
            mood,
            weather,
            tags: [],
        };
        setDiaryEntries((prev) => {
            if (entry) {
                return prev.map((e) => (e.id === entry.id ? newEntry : e));
            }
            return [...prev, newEntry];
        });
        setIsEditing(false);
    };
    const handleDelete = () => {
        if (entry) {
            setDiaryEntries((prev) => prev.filter((e) => e.id !== entry.id));
            setContent("");
            setTitle("");
            setMood("neutral");
            setWeather("");
            setIsEditing(true);
        }
    };
    if (!isEditing && entry) {
        return (_jsxs("div", { className: styles.diaryView, children: [_jsxs("div", { className: styles.diaryHeader, children: [entry.title && _jsx("h3", { className: styles.diaryTitle, children: entry.title }), _jsxs("div", { className: styles.diaryMeta, children: [_jsx("span", { className: styles.mood, children: moodEmojis[entry.mood || "neutral"] }), entry.weather && (_jsx("span", { className: styles.weather, children: entry.weather }))] })] }), _jsx("div", { className: styles.diaryContent, children: entry.content }), _jsxs("div", { className: styles.diaryActions, children: [_jsx("button", { className: styles.editButton, onClick: () => setIsEditing(true), children: "\uC218\uC815" }), _jsx("button", { className: styles.deleteButton, onClick: handleDelete, children: "\uC0AD\uC81C" })] })] }));
    }
    return (_jsxs("div", { className: styles.diaryForm, children: [_jsx("div", { className: styles.formGroup, children: _jsx("input", { type: "text", value: title, onChange: (e) => setTitle(e.target.value), placeholder: "\uC77C\uAE30 \uC81C\uBAA9 (\uC120\uD0DD\uC0AC\uD56D)", className: styles.titleInput }) }), _jsxs("div", { className: styles.moodSelector, children: [_jsx("label", { children: "\uAE30\uBD84 \uAE30\uB85D" }), _jsx("div", { className: styles.moodOptions, children: Object.entries(moodEmojis).map(([moodKey, emoji]) => (_jsx("button", { type: "button", className: `${styles.moodOption} ${mood === moodKey ? styles.selected : ""}`, onClick: () => setMood(moodKey), children: emoji }, moodKey))) })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uB0A0\uC528" }), _jsxs("select", { value: weather, onChange: (e) => setWeather(e.target.value), className: styles.weatherSelect, children: [_jsx("option", { value: "", children: "\uB0A0\uC528 \uC120\uD0DD" }), weatherOptions.map((option) => (_jsx("option", { value: option, children: option }, option)))] })] }), _jsx("div", { className: styles.formGroup, children: _jsx("textarea", { value: content, onChange: (e) => setContent(e.target.value), placeholder: "\uD14D\uC2A4\uD2B8\uB97C \uC785\uB825\uD574 \uC8FC\uC138\uC694", className: styles.contentInput, rows: 10 }) }), _jsxs("div", { className: styles.formActions, children: [entry && (_jsx("button", { type: "button", className: styles.cancelButton, onClick: () => setIsEditing(false), children: "\uCDE8\uC18C" })), _jsx("button", { type: "button", className: styles.saveButton, onClick: handleSave, disabled: !content.trim(), children: "\uC800\uC7A5" })] })] }));
};
export default DiarySection;
