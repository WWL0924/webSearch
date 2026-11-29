---
title: Document
slug: Web/API/Document
l10n:
  sourceCommit: ee03b8deb5423c80e1cb8f6930a6f52e3f49e678
---

**`Document`** 接口表示任何在浏览器中载入的 Web 页面，并作为 Web 页面内容的入口，也就是 [DOM 树](/zh-CN/docs/Web/API/Document_Object_Model#什么是_dom_树？)。

DOM 树包含了像 、 这样的元素，以及大量[其他元素](/zh-CN/docs/Web/HTML/Reference/Elements)。它向文档本身提供了全局操作功能，能解决如何获取页面的 URL，如何在文档中创建一个新的元素这样的问题。

`Document` 接口描述了任何类型的文档的通用属性与方法。根据不同的文档类型（例如 [HTML](/zh-CN/docs/Web/HTML)、[XML](/zh-CN/docs/Web/XML)、SVG……），还有更多可用的 API：使用 `"text/html"` 作为内容类型的 HTML 文档，还实现了  接口，而 XML 和 SVG 文档则实现了  接口。

## 构造函数

- 
  - : 创建一个新的 `Document` 对象。

## 实例属性

_此接口还继承了  和  接口。_

-  
  - : 返回目前处于聚焦状态的 。
-  
  - : 返回一个表示当前在文档上活动的[视图转换](/zh-CN/docs/Web/API/View_Transition_API)的  实例，如果没有活动的视图转换则返回 `null`。
- 
  - : 添加用于构造文档样式表的数组。这些样式表也可与同一文档的影子 DOM 子树共享。
- 
  - : 返回当前文档的  或 frameset 节点。
-  
  - : 返回文档正在使用的字符集。
- Document.childElementCount 
  - : 返回当前文档的子元素数量。
- Document.children 
  - : 返回当前文档的子元素。
-  
  - : 指示文档是否以*怪异模式*（quirks）或*严格模式*（strict）渲染。
-  
  - : 根据当前文档的 MIME 标头，返回其内容类型（Content-Type）。
-  
  - : 返回目前正在处理且[不是 JavaScript 模块](https://github.com/whatwg/html/issues/997)的  元素。
-  
  - : 返回当前文档的文档类型定义（Document Type Definition，DTD）。
-  
  - : 返回当前文档的一个直接子节点。对于 HTML 文档，一般为代表该文档的  元素的  对象。
-  
  - : 返回文档的位置（字符串形式）。
-  
  - : 返回包含文档中所有嵌入式元素  的 。
-   
  - : 返回表示应用于文档的特性策略的  接口。
- Document.firstElementChild 
  - : 返回当前文档的第一个子元素。
- 
  - : 返回当前文档的  接口。
-  
  - : 返回包含文档中所有表单元素  的 。
-  
  - : 返回当前文档的 FragmentDirective。
-  
  - : 返回文档中正处于全屏模式的元素。
-  
  - : 返回当前文档的  元素。
-  
  - : 返回一个表明当前页面是否隐藏的布尔值。
-  
  - : 返回包含文档中所有图片的 。
-  
  - : 返回与当前文档相关联的 DOM 实现。
- Document.lastElementChild 
  - : 返回当前文档的最后一个子元素。
-  
  - : 返回包含文档中所有超链接的 。
-  
  - : 返回文档中正处于画中画模式的。
-  
  - : 若画中画特性可用，则返回 `true`。
-  
  - : 返回一个包含可用插件的 。
-  
  - : 当指针被锁定时，返回鼠标事件的目标的元素集合。若锁定正处于等待状态、指针已被解锁，或是目标正处于另一个文档中，则返回 `null`。
-   
  - : 返回一个表示文档当前是否处于预渲染过程（通过[推测规则 API](/zh-CN/docs/Web/API/Speculation_Rules_API) 启动）中的布尔值。
-  
  - : 返回包含文档中所有的  元素的 。
-  
  - : 返回对用于滚动文档的的引用。
-  
  - : 返回一个包含显式链接或嵌入到文档中的  对象的 。
-  
  - : 返回一个在页面加载时自动创建的特殊 DocumentTimeline 实例。
-  
  - : 返回一个表明当前文档的可见性的字符串（`string`）。可能的取值有 `visible`、`hidden`、`prerender` 和 `unloaded`。

### HTMLDocument 的扩展

_HTML 文档的 `Document` 接口继承了  接口，或为文档进行了扩展：_

- 
  - : 返回一个使用分号分隔的 cookie 列表，或设置单个 cookie。
-  
  - : 返回一个对 window 对象的引用。
- 
  - : 获取或设置编辑整个文档的能力。
- 
  - : 获取或设置文档的文字方向（rtl 或 ltr）。
-  
  - : 表示全屏模式是否可用。
-  
  - : 返回文档最后修改的时间。
-  
  - : 返回当前文档的 URI。
-  
  - : 返回当前文档的加载状态。
-  
  - : 返回链接到此页的页面的 URI。
- 
  - : 获取或设置当前文档的标题。
-  
  - : 以字符串形式返回文档的位置。
- 具名属性
  - : 文档中的某些元素也以属性的形式暴露：
    - 对于每个 、、、 和  元素，其 `name`（如果非空）都会被暴露出来。例如，如果文档包含 `<iframe name="my_form">`，那么 `document["my_form"]`（及其等价的 `document.my_form`）会返回对该元素的引用。
    - 对于每个  元素，其 `id`（如果非空）也会被暴露出来。
    - 对于每个具有非空 `name` 的  元素，其 `id`（如果非空）也会被暴露出来。

    如果某个属性对应单个元素，则直接返回该元素。如果该单个元素是一个 iframe，则返回其 HTMLIFrameElement/contentWindow 代替。如果该属性对应多个元素，则返回一个包含所有这些元素的 HTMLCollection。

### 已弃用的属性

-  
  - : 返回或设置文档正文部分激活的链接的颜色。
-  
  - : 返回一个以文档节点为根节点的  集合，以访问文档中所有的元素。这是遗留的非标准属性，不应使用。
-   
  - : 返回文档中所有锚点元素的列表。
-   
  - : 返回一个空的 HTMLCollection。过去用于返回文档中的小应用程序（applet）列表的遗留属性。
-  
  - : 获取或设置当前文档的背景颜色。
-   
  - :  的别名，请使用原始属性替换。
-  
  - : 获取或设置当前文档的域。
-  
  - : 获取或设置当前文档的前景色或文本颜色。
-  
  - : 若文档处于[全屏模式](/zh-CN/docs/Web/API/Fullscreen_API)，则返回 `true`。
-   
  - :  的别名，请使用原始属性替换。
-    
  - : 返回最后启用的样式表的名字。在设置  前，其值都为 `null`。
-  
  - : 获取或设置文档中超链接的颜色。
-    
  - : 返回文档作者首选的样式表。
-  
  - : 类似于 ，但其仅用于  根元素。请使用后者代替。
-   
  - : 返回当前正使用的样式表的集合。
-    
  - : 返回文档上可用样式表的集合。
-  
  - : 获取或设置被访问的超链接的颜色。
-  
  - : 返回由 XML 声明的编码类型。
- `Document.xmlStandalone` 
  - : 若 XML 声明指定的文档是独立的（_例如_：文档类型定义的外部内容会影响文档的内容），则返回 `true`，否则返回 `false`。
-  
  - : 返回 XML 声明中指定的版本号，若声明不存在则为 `"1.0"`。

## 实例方法

_该接口还继承了  和  接口。_

- 
  - : 从外部文档中转移节点。
- 
  - : 在文档的最后一个子节点后插入一个 Node 对象或字符串的集合。
-   
  - : 指定屏幕阅读器应朗读给定的文本字符串。
-   
  - : 返回一个会兑现为对象数组（表示用户最近三个周期中的热门主题）的 promise。默认情况下，该方法还会使浏览器记录调用者观察到的当前页面访问信息，以便稍后在主题计算中使用页面的主机名。有关更多详细信息，请参阅[主题 API](/zh-CN/docs/Web/API/Topics_API)。
- `Document.captureEvents()` 
  - : 参见 。
- 
  - : 返回一个包含 DOM 节点（包含插入符号以及该符号在节点中的字符偏移量）的  对象。
-  
  - : 获取一个  对象，其为指定坐标下的文档片段。
- 
  - : 创建一个新的  对象并返回。
- 
  - : 在给定命名空间创建一个新的属性节点并返回。
- 
  - : 创建一个新的数据（CDATA）节点并返回。
- 
  - : 创建一个新的注释节点并返回。
- 
  - : 创建一个新的文档片段。
- 
  - : 用给定标签名创建一个新的元素。
- 
  - : 用给定标签名和命名空间创建一个新的元素。
-  
  - : 创建一个事件对象。
- 
  - : 创建一个  对象。
- 
  - : 创建一个新的  对象。
- 
  - : 创建一个  对象。
- 
  - : 创建一个文本节点。
-   
  - : 创建一个  对象。
-   
  - : 创建一个  对象。
- 
  - : 创建一个  对象。
- 
  - : 返回指定坐标最顶层的元素。
- 
  - : 返回包含指定坐标下所有元素的数组。
-   
  - : 启用指定的样式表集合。
- 
  - : 阻止文档的全屏元素以全屏模式显示。
- 
  - : 从浮动的画中画窗口中移除视频，并返回到它的原始容器。
- 
  - : 释放指针锁。
- 
  - : 返回包含所有目前有效的  对象（其目标元素为 `document` 的后代）的数组。
- `Document.getBoxQuads()` 
  - : 返回一个 DOMQuad 对象（表示节点中的 CSS 片段）的列表。
- 
  - : 返回标识元素的引用对象。
- 
  - : 返回具有给定类名的元素列表。
- 
  - : 返回具有给定标签名的元素列表。
- 
  - : 返回具有给定标签名和命名空间的元素列表。
- 
  - : 返回一个  对象，表示用户选择的文本范围或是插入符号当前的位置。
- Document.hasPrivateToken() 
  - : 返回一个会兑现为用于表示浏览器是否有来自特定发行者的[私有状态令牌](/zh-CN/docs/Web/API/Private_State_Token_API)的布尔值的 Promise。
- Document.hasRedemptionRecord() 
  - : 返回一个会兑现为用于表示浏览器是否有来自特定发行者的[兑换记录](/zh-CN/docs/Web/API/Private_State_Token_API/Using#兑换令牌)的布尔值的 promise。
- 
  - : 返回一个 Promise，其会兑现一个用于表示文档是否有未分区 cookie 访问权限的布尔值。
- 
  - :  的新名称。
- 
  - : 返回外部文档的节点的拷贝。
- 
  - : 将给定 Node 移动到 `Document` DOM 节点内（作为直接子节点）的给定参考节点之前，而不通过先移除然后再插入的方式。
-  
  - : 允许你更改指定元素 ID 的背景图像所用的元素。
- 
  - : 在文档的第一个子节点前插入一个 Node 对象或字符串的集合。
- 
  - : 返回文档中与指定的选择器匹配的第一个元素节点。
- 
  - : 返回包含文档中与指定的选择器匹配的所有元素节点的列表。
-  
  - : 若鼠标在当前文档的某一个元素之上，则释放当前的鼠标捕获。
- `Document.releaseEvents()` 
  - : 参见 。
- 
  - : 用一个指定的新的子节点集合替换替换文档中现有的子节点。
- 
  - : 允许在第三方上下文中加载的文档（即嵌入在 iframe 的）请求访问未分区 cookie，以便在默认情况下，用户代理可以通过阻止在第三方上下文中加载的网站访问未分区 cookie 来提高隐私性。
-  
  - : 允许顶级站点代表来自同一[关联网站集合](/zh-CN/docs/Web/API/Storage_Access_API/Related_website_sets)中的其他站点的嵌入内容请求第三方 cookie 访问。
- Document.startViewTransition()
  - : 启动新的View Transition API并返回一个表示它的 ViewTransition 对象。

`Document` 接口使用  接口扩展：

- 
  - : 编译一个用于（重复）执行的 [`XPathExpression`](/zh-CN/docs/Web/API/XPathExpression)。
- 
  - : 原样返回输入的节点。
- 
  - : 执行一个 XPath 表达式。

### HTML 文档的扩展

HTML 文档的 `Document` 接口继承了  接口，或为文档进行了扩展：

-  
  - : 这个方法没有任何作用。
- 
  - : 关闭用于写入的文档流。
-  
  - : 在可编辑文档中执行格式化命令。
- 
  - : 返回一个具有给定名称的元素的列表。
- 
  - : 若焦点目前位于给定的文档内，则返回 `true`。
- 
  - : 打开用于写入的文档流。
-   
  - : 若可在当前范围内执行格式化命令，则返回 `true`。
- `Document.queryCommandIndeterm()` 
  - : 若格式化命令在当前范围内处于不确定的状态，则返回 `true`。
-   
  - : 若格式化命令已在当前范围内执行，则返回 `true`。
-   
  - : 若当前范围支持格式化命令，则返回 `true`。
- `Document.queryCommandValue()` 
  - : 返回格式化命令当前的范围值。
- 
  - : 向文档写入文本。
- 
  - : 向文档写入一行文本。

## 静态方法

_此接口还继承了  和  接口。_

- Document/parseHTML_static 
  - : 以 XSS 安全的方式，通过对 HTML 字符串进行净化处理，创建一个新的 `Document` 对象。
- Document/parseHTMLUnsafe_static
  - : 通过 HTML 字符串创建一个新的 `Document` 对象，而不执行任何清理操作。该字符串可能包含声明式影子根。

## 事件

可以使用 `addEventListener()` 或为该接口的事件处理器属性 `oneventname` 赋值的方式来监听这些事件。除了下面列出的事件之外，许多事件还可以在文档树中包含的Node冒泡。

-   
  - : 在静态的  元素执行完其中的脚本时触发。
-   
  - : 在静态的  开始执行脚本时触发。
- Document.prerenderingchange_event 
  - : 在预渲染文档被激活（即用户查看该页面）时触发。
- 
  - : 在违反内容安全策略时触发。
- 
  - : 在标签页内容变为可见或隐藏时触发。

### 全屏事件

- 
  - : 在 `Document` 进入或退出[全屏](/zh-CN/docs/Web/API/Fullscreen_API/Guide)模式时触发。
- 
  - : 在尝试进入或退出[全屏](/zh-CN/docs/Web/API/Fullscreen_API/Guide)模式而发生错误时触发。

### 加载和卸载事件

- 
  - : 在文档完全加载并解析后触发，无需等待样式表、图像和子框架完成加载。
- 
  - : 在文档的  属性发生变化时触发。

### 指针锁定事件

- 
  - : 在指针被锁定或解锁时触发。
- 
  - : 在尝试锁定指针失败时触发。

### 滚动事件

- 
  - : 在文档视图或元素被滚动时触发。
- 
  - : 在文档视图或元素完成滚动时触发。
- Document/scrollsnapchange_event 
  - : 在滚动操作结束而选择了新的滚动捕捉目标时，在滚动容器上触发。
- Document/scrollsnapchanging_event 
  - : 在浏览器确定有新的滚动捕捉目标待定（即若当前滚动手势结束，则会被选中）时，在滚动容器上触发。

### 选择事件

- 
  - : 在文档中的选中的文本发生改变时触发。

### 冒泡事件

并非所有冒泡事件都能到达 `Document` 对象。只有以下事件可以，并且可以在 `Document` 对象上监听：

- `abort`
- Element/auxclick_event
- Element/beforeinput_event
- Element/beforematch_event
- HTMLElement/beforetoggle_event
- Element/blur_event
- `cancel`
- HTMLMediaElement/canplay_event
- HTMLMediaElement/canplaythrough_event
- HTMLElement/change_event
- Element/click_event
- HTMLDialogElement/close_event
- HTMLCanvasElement/contextlost_event
- Element/contextmenu_event
- HTMLCanvasElement/contextrestored_event
- Element/copy_event
- HTMLTrackElement/cuechange_event
- Element/cut_event
- Element/dblclick_event
- HTMLElement/drag_event
- HTMLElement/dragend_event
- HTMLElement/dragenter_event
- HTMLElement/dragleave_event
- HTMLElement/dragover_event
- HTMLElement/dragstart_event
- HTMLElement/drop_event
- HTMLMediaElement/durationchange_event
- HTMLMediaElement/emptied_event
- HTMLMediaElement/ended_event
- HTMLElement/error_event
- Element/focus_event
- HTMLFormElement/formdata_event
- Element/input_event
- HTMLInputElement/invalid_event
- Element/keydown_event
- Element/keypress_event
- Element/keyup_event
- HTMLElement/load_event
- HTMLMediaElement/loadeddata_event
- HTMLMediaElement/loadedmetadata_event
- HTMLMediaElement/loadstart_event
- Element/mousedown_event
- Element/mouseenter_event
- Element/mouseleave_event
- Element/mousemove_event
- Element/mouseout_event
- Element/mouseover_event
- Element/mouseup_event
- Element/paste_event
- HTMLMediaElement/pause_event
- HTMLMediaElement/play_event
- HTMLMediaElement/playing_event
- HTMLMediaElement/progress_event
- HTMLMediaElement/ratechange_event
- HTMLFormElement/reset_event
- HTMLVideoElement/resize_event
- Element/scroll_event
- Element/scrollend_event
- Element/securitypolicyviolation_event
- HTMLMediaElement/seeked_event
- HTMLMediaElement/seeking_event
- HTMLInputElement/select_event
- HTMLSlotElement/slotchange_event
- HTMLMediaElement/stalled_event
- HTMLFormElement/submit_event
- HTMLMediaElement/suspend_event
- HTMLMediaElement/timeupdate_event
- HTMLElement/toggle_event
- HTMLMediaElement/volumechange_event
- HTMLMediaElement/waiting_event
- Element/wheel_event

## 规范

## 浏览器兼容性

