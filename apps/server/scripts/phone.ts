class Phone {
  play(name: string) {
    console.log(`${name} is playing`);
  }
}

class Android extends Phone {
  play(name: string) {
    console.log(`${name} is playing in android`);
  }
}

class Iphone extends Phone {
  play(name: string) {
    console.log(`${name} is playing in iphone`);
  }
}

interface Stu {
  name: string;
  phone: Phone;
}
class Student {
  constructor(stu: Stu) {
    this.name = stu.name;
    this.phone = stu.phone;
  }
  // 静态变量
  static version: string = '1.0.0';
  private name: string;
  private phone: Phone;
  play() {
    this.phone.play(this.name);
  }
}

const harri = new Student({ name: 'harri', phone: new Iphone() });
harri.play();

const romance = new Student({ name: 'romance', phone: new Android() });
romance.play();

console.log(' Student.version ', Student.version);
