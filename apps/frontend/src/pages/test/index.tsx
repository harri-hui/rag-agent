import { useState } from 'react';

export default function TestPage() {
  const [name, setName] = useState('John');
  const [count, setCount] = useState(0);

  return (
    <div className="page-enter">
      <h1>Test 页面</h1>
      <button onClick={() => setCount(count + 1)}>点击次数: {count}</button>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <Child name={name} />
    </div>
  );
}

const Child = function Child({ name }: { name: string }) {
  console.log('***我是子组件', name);
  return <div>{name}</div>;
};
