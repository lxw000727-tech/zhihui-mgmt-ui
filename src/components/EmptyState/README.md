# EmptyState · 统一空状态（02 规范 S8）

```vue
<ElTable :data="list">
  <template #empty>
    <EmptyState
      :filtered="hasActiveFilter && total === 0"
      :show-create="checkPermi(['xxx:create'])"
      @clear="resetQuery(); getList()"
      @create="openForm()"
    />
  </template>
  <!-- 列… -->
</ElTable>
```

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `filtered` | `boolean` | `false` | 筛选未命中态（有生效条件且 total=0） |
| `showCreate` | `boolean` | `false` | 无数据态显示「新增第一笔」（需有新增权限） |
| `title` / `description` | `string` | — | 覆盖默认文案 |
| `createText` / `clearText` | `string` | `'新增第一笔'` / `'清空筛选'` | — |

事件：`create`、`clear`。禁止各页继续用 el-table 默认「暂无数据」。
