type TagListProps = {
  tags: string[]
  label: string
}

export default function TagList({ tags, label }: TagListProps) {
  if (tags.length === 0) {
    return null
  }

  return (
    <ul className="span-box" aria-label={label}>
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  )
}
