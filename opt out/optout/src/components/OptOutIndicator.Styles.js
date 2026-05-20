import styled from '@emotion/styled';

export const Container = styled("div")`
  padding-left: 3%;
  padding-right: 3.75%;
  padding-top: 8px;
  padding-bottom: 12px;
  ${(props) => props.theme.Chat.WelcomeMessage.Container}
`;

export const OptOutText = styled("div")`
  min-height: 36px;
  max-height: 82px;
  border: 0px;
  display: block;
  font-size: 12px;
  font-family: inherit;
  width: 100%;
  resize: none;
  outline: none;
  box-sizing: border-box;
  padding-left: 12px;
  padding-right: 12px;
  padding-top: 8px;
  padding-bottom: 8px;
  overflow-x: hidden;
  overflow-y: auto;
  border-radius: 16px;
  ${(props) => props.theme.Chat.MessageInput.Container};
`;
