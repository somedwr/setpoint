import { Link } from "react-router-dom";

export default function CardGrid({ cards }) {
  return (
    <div className="card-grid">
      {cards.map((card) => (
        <Link key={card.to} to={card.to} className="card">
          <h3>{card.title}</h3>
          <p>{card.description}</p>
        </Link>
      ))}
    </div>
  );
}