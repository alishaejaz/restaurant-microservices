import { Link } from "react-router-dom";
import Plate from "../components/Plate";
import { LoadError, Loading } from "../components/Feedback";
import { useFetch } from "../utils/useFetch";

export default function Home() {
  const { data, error, reload } = useFetch("/categories");

  return (
    <section className="cloth">
      <div className="tile-band" />
      <div className="cloth-inner">
        <div className="cloth-text">
          <p className="urdu" lang="ur" dir="rtl">دسترخوان</p>
          <h1>The table is laid. Order in two minutes.</h1>
          {/*<h1>The table is laid. Take what you like.</h1> */}
          <p>
            A dastarkhwan is the cloth a family spreads before a meal. Ours has biryani next to
            dumplings next to cake. Pick a plate and we will bring it to your door.
          </p>
          <Link className="btn" to="/menu" data-testid="hero-menu">See the full menu</Link>
        </div>
        {error ? (
          <LoadError message={error} onRetry={reload} />
        ) : !data ? (
          <Loading what="the table" />
        ) : (
          <ul className="spread">
            {data.categories.slice(0, 6).map((category) => (
              <li key={category._id}>
                <Link to={`/menu?category=${category._id}`}>
                  <Plate image={category.image} />
                  <strong>{category.name}</strong>
                  <span>{category.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
