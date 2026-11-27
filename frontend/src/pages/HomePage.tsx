import { useState } from 'react'
import WeatherWidget from '../components/WeatherWidget'

const skills = ['Java', 'C#', 'Python', 'React', 'Node.js', 'JavaScript', 'HTML', 'CSS', 'Git', 'SQL']
const whiteArrow = 'https://img.icons8.com/ios-glyphs/100/ffffff/expand-arrow.png'
const goldArrow = 'https://img.icons8.com/ios-glyphs/100/D7BA7D/expand-arrow.png'

export default function HomePage() {
  const [arrowHighlighted, setArrowHighlighted] = useState(false)

  return (
    <div className="home-page">
      <section id="home-section">
        <div className="hero-container max-width-container">
          <h1>Welcome to my portfolio</h1>
          <p>
            I am a web developer with a passion for creating beautiful and
            functional websites. I have experience with HTML, CSS, JavaScript,
            and React. I am always looking to learn new technologies and improve
            my skills. Scroll down to learn more about me and view my projects.
          </p>
          <WeatherWidget />
        </div>
        <a
          href="#about-section"
          className="hero-link-group"
          onMouseEnter={() => setArrowHighlighted(true)}
          onMouseLeave={() => setArrowHighlighted(false)}
          onFocus={() => setArrowHighlighted(true)}
          onBlur={() => setArrowHighlighted(false)}
        >
          <span>View my portfolio</span>
          <img src={arrowHighlighted ? goldArrow : whiteArrow} alt="" />
        </a>
      </section>
      <div className="max-width-container">
        <section id="about-section">
          <h2>About</h2>
          <p>
            I am a web developer with a passion for creating beautiful and
            functional websites. I have experience with HTML, CSS, JavaScript,
            and React. I am always looking to learn new technologies and improve
            my skills.
          </p>
        </section>
        <section id="skills-section">
          <h2>Skills</h2>
          <ul className="skills-span-box">
            {skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
