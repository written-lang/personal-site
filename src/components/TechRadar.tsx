type Skill = { id: string; name: string; category: string; proficiency: number };

export function TechRadar({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) return null;

  const byCategory = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    acc[skill.category] = acc[skill.category] || [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  return (
    <div className="tech-radar">
      {Object.entries(byCategory).map(([category, items]) => (
        <div key={category} className="tech-radar-group">
          <h4>{category}</h4>
          <div className="tech-radar-bars">
            {items.map((skill) => (
              <div key={skill.id} className="tech-radar-row">
                <span className="tech-radar-name">{skill.name}</span>
                <div className="tech-radar-track">
                  <div className="tech-radar-fill" style={{ width: `${skill.proficiency}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
