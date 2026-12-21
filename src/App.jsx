
import React, { useEffect, useState } from "react";

import {
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  doc,
  getDoc
} from "firebase/firestore";

import {
  Newspaper,
  CalendarDays,
  Tags,
  UserRound,
  Crown,
  Gift,
  LogIn,
  LogOut,
  Sparkles
} from "lucide-react";

import {
  auth,
  db,
  googleProvider,
  firebaseReady
} from "./firebase";

const services = [
  { name: "Маникюр без покрытия", price: 35 },
  { name: "Маникюр + гель-лак", price: 55 },
  { name: "Снятие покрытия", price: 10 },
  { name: "Укрепление", price: 15 },
  { name: "Дизайн ногтей", price: 5 }
];

const navigation = [
  { id: "news", title: "Новости", icon: Newspaper },
  { id: "booking", title: "Запись", icon: CalendarDays },
  { id: "price", title: "Прайс", icon: Tags },
  { id: "profile", title: "Профиль", icon: UserRound }
];

export default function App() {
  const [active, setActive] = useState("news");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [news, setNews] = useState([]);
  const [service, setService] = useState(services[1].name);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!auth) return;

    return onAuthStateChanged(auth, async currentUser => {
      setUser(currentUser);

      if (currentUser && db) {
        const snapshot = await getDoc(
          doc(db, "users", currentUser.uid)
        );

        setProfile(
          snapshot.exists() ? snapshot.data() : null
        );
      } else {
        setProfile(null);
      }
    });
  }, []);

  useEffect(() => {
    if (!db) return;

    async function loadNews() {
      try {
        const newsQuery = query(
          collection(db, "news"),
          where("published", "==", true),
          orderBy("createdAt", "desc"),
          limit(20)
        );

        const snapshot = await getDocs(newsQuery);

        setNews(
          snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
          }))
        );
      } catch (error) {
        console.error(error);
      }
    }

    loadNews();
  }, []);

  async function login() {
    if (!auth) {
      setMessage("Сначала подключите Firebase.");
      return;
    }

    try {
      await signInWithPopup(auth, googleProvider);
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function logout() {
    if (auth) await signOut(auth);
  }

  async function submitBooking(event) {
    event.preventDefault();

    if (!user || !db) {
      setMessage("Войдите через Google перед записью.");
      return;
    }

    if (!date) {
      setMessage("Выберите дату.");
      return;
    }

    try {
      await addDoc(collection(db, "bookings"), {
        uid: user.uid,
        customerName: user.displayName || "",
        email: user.email || "",
        service,
        date,
        time,
        status: "pending",
        createdAt: Date.now()
      });

      setMessage(
        "Заявка отправлена! Ожидайте подтверждения."
      );

      setDate("");
    } catch (error) {
      setMessage("Ошибка записи: " + error.message);
    }
  }

  function renderNews() {
    return (
      <>
        <section className="hero">
          <span className="eyebrow">WELCOME TO NAILSFATIMA</span>
          <h1>Твоя красота<br />в деталях</h1>
          <p>
            Уход, эстетика и внимание к каждой детали.
          </p>
          <button onClick={() => setActive("booking")}>
            Записаться →
          </button>
        </section>

        <h2>Новости салона</h2>

        {news.length === 0 && (
          <div className="panel">
            Пока нет опубликованных новостей.
          </div>
        )}

        {news.map(item => (
          <article className="panel" key={item.id}>
            <span className="eyebrow">NAILSFATIMA NEWS</span>
            <h3>{item.title}</h3>
            <p>{item.content}</p>
          </article>
        ))}
      </>
    );
  }

  function renderBooking() {
    return (
      <>
        <span className="eyebrow">YOUR APPOINTMENT</span>
        <h1>Онлайн-запись</h1>

        <form className="panel form" onSubmit={submitBooking}>
          <label>
            Выберите услугу
            <select
              value={service}
              onChange={event => setService(event.target.value)}
            >
              {services.map(item => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Дата
            <input
              type="date"
              value={date}
              min={new Date().toISOString().slice(0, 10)}
              onChange={event => setDate(event.target.value)}
              required
            />
          </label>

          <label>
            Время
            <select
              value={time}
              onChange={event => setTime(event.target.value)}
            >
              {[
                "09:00", "10:00", "11:00",
                "12:00", "13:00", "14:00",
                "15:00", "16:00", "17:00",
                "18:00"
              ].map(item => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <button className="wide" type="submit">
            Отправить заявку
          </button>
        </form>
      </>
    );
  }

  function renderPrice() {
    return (
      <>
        <span className="eyebrow">OUR SERVICES</span>
        <h1>Прайс-лист</h1>

        <div className="panel">
          {services.map(item => (
            <div className="price" key={item.name}>
              <span>{item.name}</span>
              <strong>{item.price} BYN</strong>
            </div>
          ))}
        </div>

        <p className="muted small">
          Итоговая стоимость зависит от сложности работы.
        </p>
      </>
    );
  }

  function renderProfile() {
    return (
      <>
        <span className="eyebrow">YOUR ACCOUNT</span>
        <h1>Профиль</h1>

        <div className="panel account">
          {user ? (
            <>
              <div className="avatar">
                {user.displayName?.[0] || "N"}
              </div>

              <h2>{user.displayName}</h2>
              <p className="muted">{user.email}</p>

              <div className="perks">
                <div>
                  <Crown />
                  <span>
                    VIP<br />
                    <strong>
                      {profile?.vip ? "Активен" : "Нет"}
                    </strong>
                  </span>
                </div>

                <div>
                  <Gift />
                  <span>
                    Бонусы<br />
                    <strong>
                      {profile?.bonusBalance ?? 0} BYN
                    </strong>
                  </span>
                </div>
              </div>

              <p className="muted small">
                ID клиента: {profile?.clientId || "Ожидает создания"}
              </p>

              <button className="outline" onClick={logout}>
                <LogOut size={17} /> Выйти
              </button>
            </>
          ) : (
            <>
              <div className="avatar">
                <UserRound />
              </div>

              <h2>Добро пожаловать!</h2>
              <p className="muted">
                Войдите, чтобы пользоваться личным кабинетом.
              </p>

              <button onClick={login}>
                <LogIn size={17} /> Войти через Google
              </button>
            </>
          )}
        </div>
      </>
    );
  }

  const pages = {
    news: renderNews,
    booking: renderBooking,
    price: renderPrice,
    profile: renderProfile
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="logo">NF</div>

        <div>
          <div className="brand">NailsFatima</div>
          <div className="subtitle">
            BEAUTY • CARE • CONFIDENCE
          </div>
        </div>

        <Sparkles className="sparkle" />
      </header>

      <main>
        {message && (
          <div className="notice" onClick={() => setMessage("")}>
            {message} ×
          </div>
        )}

        {pages[active]()}

        {!firebaseReady && (
          <div className="setup">
            Для работы необходимо добавить настройки Firebase.
          </div>
        )}
      </main>

      <nav className="bottom-nav">
        {navigation.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={active === item.id ? "active" : ""}
              onClick={() => {
                setActive(item.id);
                setMessage("");
              }}
            >
              <Icon size={21} />
              <span>{item.title}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
