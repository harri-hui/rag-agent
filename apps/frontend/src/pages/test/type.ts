const arr = [1, 2, 3, 4];

arr[0] = 10;

const newArr: readonly number[] = [1, 2, 3, 4] as const;

console.log(arr, newArr);

type Color = 'red' | 'green';
type RGB = [number, number, number];

const palette = {
  red: [255, 0, 0],
  green: '#e4393c',
} satisfies Record<Color, string | RGB>;

console.log(palette);

function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

getProperty(palette, 'red'); // returns [255, 0, 0]

//infer 的使用方式
// infer 是什么，模式匹配 + 推导占位
