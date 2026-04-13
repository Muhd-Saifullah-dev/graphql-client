export interface Todo {
  __typename: string;
  id: number;
  completed: boolean;
  todo: string;
  created_at: string;
}

export type TodoType = {
  todos: Array<Todo>;
};
export type CreateTodoResponse = {
  createTodo: Todo;
};

export type CreateTodoVariables = {
  todo: string;
};