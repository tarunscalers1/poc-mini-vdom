// minimal rendering + diffing engine

export function render(vnode, container) {
  const prevVNode = container.__vdom;
  if (!prevVNode) {
    container.appendChild(createDom(vnode));
  } else {
    diff(container, vnode, prevVNode);
  }
  container.__vdom = vnode;
}

function createDom(vnode) {
  if (typeof vnode.type === "function") {
    const rendered = vnode.type(vnode.props || {});
    vnode.__rendered = rendered;
    const dom = createDom(rendered);
    vnode.dom = dom;
    return dom;
  }

  if (vnode.type === "TEXT_ELEMENT") {
    const textNode = document.createTextNode(vnode.props.nodeValue);
    vnode.dom = textNode;
    return textNode;
  }

  const dom = document.createElement(vnode.type);
  updateDomProps(dom, {}, vnode.props);
  (vnode.props.children || []).forEach(child => {
    dom.appendChild(createDom(child));
  });
  vnode.dom = dom;
  return dom;
}

function updateDomProps(dom, prevProps = {}, nextProps = {}) {
  for (const name in prevProps) {
    if (name === "children") continue;
    if (!(name in nextProps)) {
      setProp(dom, name, null, prevProps[name]);
    }
  }
  for (const name in nextProps) {
    if (name === "children") continue;
    if (prevProps[name] !== nextProps[name]) {
      setProp(dom, name, nextProps[name], prevProps[name]);
    }
  }
}

function setProp(dom, name, value, prevValue) {
  if (name === "className") {
    dom.className = value || "";
    return;
  }
  if (name === "style" && value && typeof value === "object") {
    for (const k in value) dom.style[k] = value[k];
    for (const k in prevValue || {}) if (!(k in (value || {}))) dom.style[k] = "";
    return;
  }
  if (name.startsWith("on") && typeof value === "function") {
    const event = name.slice(2).toLowerCase();
    if (!dom._listeners) dom._listeners = {};
    if (dom._listeners[event]) dom.removeEventListener(event, dom._listeners[event]);
    dom._listeners[event] = value;
    dom.addEventListener(event, value);
    return;
  }
  if (name.startsWith("on") && (value == null)) {
    const event = name.slice(2).toLowerCase();
    if (dom._listeners && dom._listeners[event]) {
      dom.removeEventListener(event, dom._listeners[event]);
      delete dom._listeners[event];
    }
    return;
  }
  if (name === "nodeValue") {
    dom.nodeValue = value;
    return;
  }
  if (value == null || value === false) dom.removeAttribute(name);
  else dom.setAttribute(name, value);
}

function diff(parentDom, newVNode, oldVNode, index = 0) {
  if (!oldVNode) {
    parentDom.appendChild(createDom(newVNode));
    return;
  }
  if (!newVNode) {
    const node = parentDom.childNodes[index];
    if (node) parentDom.removeChild(node);
    return;
  }

  if (typeof newVNode.type === "function" || typeof oldVNode.type === "function") {
    if (
      typeof newVNode.type === "function" &&
      typeof oldVNode.type === "function" &&
      newVNode.type === oldVNode.type
    ) {
      const newRendered = newVNode.type(newVNode.props || {});
      const oldRendered = oldVNode.__rendered || oldVNode.type(oldVNode.props || {});
      newVNode.__rendered = newRendered;
      diff(parentDom, newRendered, oldRendered, index);
      return;
    } else {
      parentDom.replaceChild(createDom(newVNode), parentDom.childNodes[index]);
      return;
    }
  }

  if (newVNode.type !== oldVNode.type) {
    parentDom.replaceChild(createDom(newVNode), parentDom.childNodes[index]);
    return;
  }

  if (newVNode.type === "TEXT_ELEMENT") {
    const domNode = parentDom.childNodes[index];
    if (newVNode.props.nodeValue !== oldVNode.props.nodeValue) {
      domNode.nodeValue = newVNode.props.nodeValue;
    }
    return;
  }

  const dom = parentDom.childNodes[index];
  updateDomProps(dom, oldVNode.props, newVNode.props);

  const oldChildren = oldVNode.props.children || [];
  const newChildren = newVNode.props.children || [];
  const max = Math.max(oldChildren.length, newChildren.length);
  for (let i = 0; i < max; i++) {
    diff(dom, newChildren[i], oldChildren[i], i);
  }
}
